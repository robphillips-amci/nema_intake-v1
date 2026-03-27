/**
 * Rules Engine Evaluator
 *
 * The core evaluation logic that processes rules against a context.
 */

import type {
  Rule,
  RuleResult,
  EvaluationResult,
  RulesEngineConfig,
  RulesEngine,
  OperatorRegistry,
} from './types.js';
import { mergeOperators, getOperator } from './operators/index.js';
import { evaluateOrGroups, getShouldPassFailed } from './grouping.js';

/**
 * Create a rules engine instance with the given configuration.
 */
export function createRulesEngine<TContext, TOutcome extends string = string>(
  config: RulesEngineConfig<TContext, TOutcome>
): RulesEngine<TContext, TOutcome> {
  // Merge standard operators with any custom operators
  const operators = mergeOperators(config.customOperators);

  /**
   * Evaluate a single rule against the context.
   */
  function evaluateRule(context: TContext, rule: Rule): RuleResult {
    // Get the actual value from the context using the configured accessor
    const actualValue = config.contextAccessor(context, rule.field_path, rule);

    // Get the operator function
    const operatorFn = getOperator(operators as OperatorRegistry<TContext>, rule.operator);

    // Build the expected value object
    const expected = {
      value: rule.value,
      value_min: rule.value_min,
      value_max: rule.value_max,
      values: rule.values,
    };

    // Evaluate the rule
    const passed = operatorFn(actualValue, expected, rule, context);

    // Build the expected value for display
    let expectedValue: unknown = rule.value;
    if (rule.operator === 'between') {
      expectedValue = `${rule.value_min} - ${rule.value_max}`;
    } else if (rule.operator === 'in' || rule.operator === 'not_in') {
      expectedValue = rule.values?.join(', ');
    } else if (rule.operator === 'is_true') {
      expectedValue = true;
    } else if (rule.operator === 'is_false') {
      expectedValue = false;
    }

    return {
      rule_id: rule.id,
      rule_code: rule.rule_code,
      rule_name: rule.name,
      rule_logic: rule.rule_logic,
      passed,
      actual_value: actualValue,
      expected_value: expectedValue,
      message: passed ? rule.success_message : rule.failure_message,
    };
  }

  /**
   * Evaluate all rules against the context.
   */
  function evaluate(
    context: TContext,
    rules: Rule[],
    subjectId: string,
    subjectType: string
  ): EvaluationResult<TOutcome> {
    // Call beforeEvaluate hook if configured
    if (config.beforeEvaluate) {
      config.beforeEvaluate(context, rules);
    }

    // Filter to active rules and sort by priority
    const activeRules = rules
      .filter(r => r.is_active)
      .sort((a, b) => a.priority_order - b.priority_order);

    // Evaluate all rules
    const ruleResults: RuleResult[] = [];
    for (const rule of activeRules) {
      const result = evaluateRule(context, rule);
      ruleResults.push(result);

      if (config.debug) {
        console.log(
          `[${config.name}] Rule ${rule.rule_code}: ${result.passed ? 'PASS' : 'FAIL'}`,
          { actual: result.actual_value, expected: result.expected_value }
        );
      }
    }

    // Process OR groups
    const orGroups = evaluateOrGroups(ruleResults);

    // Determine outcome using the configured resolver
    const outcome = config.outcomeResolver(ruleResults, orGroups, context);

    // Gather warnings (should_pass failures)
    const warnings = getShouldPassFailed(ruleResults);

    // Build the result
    const result: EvaluationResult<TOutcome> = {
      subject_id: subjectId,
      subject_type: subjectType,
      outcome,
      rule_results: ruleResults,
      passed_count: ruleResults.filter(r => r.passed).length,
      failed_count: ruleResults.filter(r => !r.passed).length,
      warnings,
      or_groups: orGroups,
    };

    // Call afterEvaluate hook if configured
    if (config.afterEvaluate) {
      config.afterEvaluate(result, context);
    }

    return result;
  }

  return {
    config,
    evaluate,
    evaluateRule,
  };
}

/**
 * Helper to get a nested value from an object using dot notation.
 * Example: getNestedValue({ a: { b: 1 } }, 'a.b') => 1
 */
export function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return current;
}

/**
 * Create a simple context accessor that uses dot notation paths.
 */
export function createSimpleContextAccessor<TContext extends Record<string, unknown>>(): (
  context: TContext,
  fieldPath: string
) => unknown {
  return (context, fieldPath) => getNestedValue(context, fieldPath);
}
