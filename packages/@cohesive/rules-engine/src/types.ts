/**
 * @cohesive/rules-engine - Core Types
 *
 * Generic type definitions for configurable rules evaluation.
 * Apps customize by providing their own context types and operators.
 */

// =============================================================================
// Rule Definition Types
// =============================================================================

/**
 * Standard operators supported out-of-the-box.
 * Apps can extend with custom operators.
 */
export type StandardOperator =
  // Comparison operators
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'greater_than_or_equal'
  | 'less_than'
  | 'less_than_or_equal'
  | 'between'
  // Set operators
  | 'in'
  | 'not_in'
  | 'contains'
  | 'not_contains'
  // Boolean operators
  | 'is_true'
  | 'is_false'
  | 'is_null'
  | 'is_not_null'
  // String operators
  | 'starts_with'
  | 'ends_with'
  | 'matches'; // regex

/**
 * How rules combine to determine outcomes.
 */
export type RuleLogic =
  | 'must_pass'      // Required - failure results in negative outcome
  | 'should_pass'    // Warning - failure is flagged but doesn't fail overall
  | 'bonus'          // Extra credit - passing improves score/priority
  | string;          // Custom logic including 'or_group_*' patterns

/**
 * A rule definition - stored in database, configured by admins.
 * Generic over TOperator to allow app-specific operators.
 */
export interface Rule<TOperator extends string = string> {
  // Identity
  id: string;
  rule_code: string;
  name: string;
  description?: string;

  // Scope
  applies_to: string;              // What entity type: 'person', 'household', 'survivor', etc.
  field_path: string;              // Dot notation path: 'income.annual', 'address.county'

  // Evaluation
  operator: TOperator | StandardOperator;
  value?: string | number | boolean | null;
  value_min?: string | number | null;
  value_max?: string | number | null;
  values?: (string | number)[];

  // Behavior
  rule_logic: RuleLogic;
  priority_order: number;
  is_active: boolean;

  // Messaging
  failure_message: string;
  success_message: string;

  // Optional metadata
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Evaluation Result Types
// =============================================================================

/**
 * Result of evaluating a single rule.
 */
export interface RuleResult {
  rule_id: string;
  rule_code: string;
  rule_name: string;
  rule_logic: RuleLogic;
  passed: boolean;
  actual_value: unknown;
  expected_value: unknown;
  message: string;
  metadata?: Record<string, unknown>;
}

/**
 * Result of evaluating all rules for a subject.
 * Generic over TOutcome to allow app-specific outcome types.
 */
export interface EvaluationResult<TOutcome extends string = string> {
  subject_id: string;
  subject_type: string;
  outcome: TOutcome;
  rule_results: RuleResult[];
  passed_count: number;
  failed_count: number;
  warnings: RuleResult[];
  or_groups: OrGroupResult[];
  metadata?: Record<string, unknown>;
}

/**
 * Result of evaluating an OR group (at least one must pass).
 */
export interface OrGroupResult {
  group_name: string;
  passed: boolean;
  results: RuleResult[];
  passing_rules: string[];  // rule_codes that passed
}

// =============================================================================
// Operator Types
// =============================================================================

/**
 * Function signature for a custom operator.
 * @param actual - The actual value from the context
 * @param expected - The expected value from the rule (value, values, value_min/max)
 * @param rule - The full rule definition for access to all properties
 * @param context - The full evaluation context
 * @returns Whether the rule passes
 */
export type OperatorFn<TContext = unknown> = (
  actual: unknown,
  expected: {
    value?: string | number | boolean | null;
    value_min?: string | number | null;
    value_max?: string | number | null;
    values?: (string | number)[];
  },
  rule: Rule,
  context: TContext
) => boolean;

/**
 * Registry of operators by name.
 */
export type OperatorRegistry<TContext = unknown> = Record<string, OperatorFn<TContext>>;

// =============================================================================
// Engine Configuration Types
// =============================================================================

/**
 * Function to extract a value from the context given a field path.
 */
export type ContextAccessor<TContext> = (
  context: TContext,
  fieldPath: string,
  rule: Rule
) => unknown;

/**
 * Function to determine the final outcome from rule results.
 */
export type OutcomeResolver<TContext, TOutcome extends string> = (
  results: RuleResult[],
  orGroups: OrGroupResult[],
  context: TContext
) => TOutcome;

/**
 * Configuration for creating a rules engine instance.
 */
export interface RulesEngineConfig<TContext, TOutcome extends string = string> {
  /** Name of this engine instance (for logging/debugging) */
  name: string;

  /** Function to extract field values from the evaluation context */
  contextAccessor: ContextAccessor<TContext>;

  /** Function to determine final outcome from rule results */
  outcomeResolver: OutcomeResolver<TContext, TOutcome>;

  /** Custom operators beyond the standard set */
  customOperators?: OperatorRegistry<TContext>;

  /** Called before evaluation begins */
  beforeEvaluate?: (context: TContext, rules: Rule[]) => void;

  /** Called after evaluation completes */
  afterEvaluate?: (result: EvaluationResult<TOutcome>, context: TContext) => void;

  /** Enable debug logging */
  debug?: boolean;
}

// =============================================================================
// Grouping Types
// =============================================================================

/**
 * Configuration for how rules are grouped.
 */
export interface GroupingConfig {
  /** Prefix used to identify OR groups (default: 'or_group_') */
  orGroupPrefix?: string;
}

// =============================================================================
// Engine Interface
// =============================================================================

/**
 * The main rules engine interface.
 */
export interface RulesEngine<TContext, TOutcome extends string = string> {
  /** Engine configuration */
  readonly config: RulesEngineConfig<TContext, TOutcome>;

  /**
   * Evaluate rules against a context.
   * @param context - The data to evaluate rules against
   * @param rules - The rules to evaluate
   * @param subjectId - Identifier for the subject being evaluated
   * @param subjectType - Type of the subject (e.g., 'person', 'household')
   * @returns Evaluation result with outcome and details
   */
  evaluate(
    context: TContext,
    rules: Rule[],
    subjectId: string,
    subjectType: string
  ): EvaluationResult<TOutcome>;

  /**
   * Evaluate a single rule against a context.
   * @param context - The data to evaluate the rule against
   * @param rule - The rule to evaluate
   * @returns Rule result with pass/fail and details
   */
  evaluateRule(context: TContext, rule: Rule): RuleResult;
}
