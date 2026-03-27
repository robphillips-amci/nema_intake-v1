/**
 * @cohesive/rules-engine
 *
 * A configurable rules evaluation engine for eligibility determination,
 * qualification checks, and business rule processing.
 *
 * @example
 * ```typescript
 * import { createRulesEngine, createStandardOutcomeResolver } from '@cohesive/rules-engine';
 *
 * const engine = createRulesEngine({
 *   name: 'my-eligibility',
 *   contextAccessor: (ctx, path) => getNestedValue(ctx, path),
 *   outcomeResolver: createStandardOutcomeResolver(),
 * });
 *
 * const result = engine.evaluate(context, rules, 'subject-123', 'person');
 * console.log(result.outcome); // 'eligible' | 'ineligible' | 'conditionally_eligible'
 * ```
 */

// Core types
export type {
  Rule,
  RuleResult,
  EvaluationResult,
  OrGroupResult,
  RulesEngineConfig,
  RulesEngine,
  OperatorFn,
  OperatorRegistry,
  ContextAccessor,
  OutcomeResolver,
  StandardOperator,
  RuleLogic,
  GroupingConfig,
} from './types.js';

// Evaluator
export {
  createRulesEngine,
  getNestedValue,
  createSimpleContextAccessor,
} from './evaluator.js';

// Grouping utilities
export {
  isOrGroup,
  groupByOrGroup,
  evaluateOrGroups,
  getMustPassFailed,
  getShouldPassFailed,
  getBonusesPassed,
  getNonOrGroupResults,
  createStandardOutcomeResolver,
} from './grouping.js';

// Operators
export {
  standardOperators,
  mergeOperators,
  getOperator,
  comparisonOperators,
  setOperators,
  booleanOperators,
  stringOperators,
} from './operators/index.js';
