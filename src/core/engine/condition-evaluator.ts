import type { Condition, ConditionOperator } from '../schema/manifest.js';
import type { ConditionEvaluation } from '../schema/trace.js';

export interface ConditionEvaluationResult {
  result: boolean;
  evaluation: ConditionEvaluation;
}

// Evaluate a condition against record data
export function evaluateCondition(
  condition: Condition,
  data: Record<string, unknown>
): ConditionEvaluationResult {
  const fieldValue = data[condition.field];
  const expression = formatExpression(condition);
  const values: Record<string, unknown> = { [condition.field]: fieldValue };

  const result = evaluateOperator(condition.operator, fieldValue, condition.value, condition.values);

  return {
    result,
    evaluation: {
      expression,
      values,
      result,
    },
  };
}

// Format condition as human-readable expression
function formatExpression(condition: Condition): string {
  const { field, operator, value, values } = condition;

  switch (operator) {
    case 'is_null':
      return `${field} is null`;
    case 'is_not_null':
      return `${field} is not null`;
    case 'in':
      return `${field} in [${values?.join(', ')}]`;
    case 'not_in':
      return `${field} not in [${values?.join(', ')}]`;
    default:
      return `${field} ${operator} ${JSON.stringify(value)}`;
  }
}

// Evaluate a single operator
function evaluateOperator(
  operator: ConditionOperator,
  fieldValue: unknown,
  conditionValue?: unknown,
  conditionValues?: unknown[]
): boolean {
  switch (operator) {
    case '==':
      return fieldValue === conditionValue;

    case '!=':
      return fieldValue !== conditionValue;

    case '>':
      if (typeof fieldValue !== 'number' || typeof conditionValue !== 'number') {
        return false;
      }
      return fieldValue > conditionValue;

    case '<':
      if (typeof fieldValue !== 'number' || typeof conditionValue !== 'number') {
        return false;
      }
      return fieldValue < conditionValue;

    case '>=':
      if (typeof fieldValue !== 'number' || typeof conditionValue !== 'number') {
        return false;
      }
      return fieldValue >= conditionValue;

    case '<=':
      if (typeof fieldValue !== 'number' || typeof conditionValue !== 'number') {
        return false;
      }
      return fieldValue <= conditionValue;

    case 'in':
      if (!conditionValues || !Array.isArray(conditionValues)) {
        return false;
      }
      return conditionValues.includes(fieldValue);

    case 'not_in':
      if (!conditionValues || !Array.isArray(conditionValues)) {
        return true;
      }
      return !conditionValues.includes(fieldValue);

    case 'is_null':
      return fieldValue === null || fieldValue === undefined;

    case 'is_not_null':
      return fieldValue !== null && fieldValue !== undefined;

    default:
      // Unknown operator - fail closed
      return false;
  }
}

// Evaluate multiple conditions with AND logic
export function evaluateConditions(
  conditions: Condition[],
  data: Record<string, unknown>
): ConditionEvaluationResult {
  if (conditions.length === 0) {
    return {
      result: true,
      evaluation: {
        expression: '(no conditions)',
        values: {},
        result: true,
      },
    };
  }

  const evaluations: ConditionEvaluation[] = [];
  let allPassed = true;

  for (const condition of conditions) {
    const { result, evaluation } = evaluateCondition(condition, data);
    evaluations.push(evaluation);
    if (!result) {
      allPassed = false;
    }
  }

  // Combine evaluations into a single result
  const combinedExpression = evaluations.map((e) => e.expression).join(' AND ');
  const combinedValues = evaluations.reduce(
    (acc, e) => ({ ...acc, ...e.values }),
    {} as Record<string, unknown>
  );

  return {
    result: allPassed,
    evaluation: {
      expression: combinedExpression,
      values: combinedValues,
      result: allPassed,
    },
  };
}
