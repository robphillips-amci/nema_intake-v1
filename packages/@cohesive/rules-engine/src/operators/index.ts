/**
 * Operators Index
 *
 * Exports all standard operators and utilities for extending.
 */

import { comparisonOperators } from './comparison.js';
import { setOperators } from './set.js';
import { booleanOperators } from './boolean.js';
import { stringOperators } from './string.js';
import type { OperatorFn, OperatorRegistry } from '../types.js';

// Re-export individual operator modules
export * from './comparison.js';
export * from './set.js';
export * from './boolean.js';
export * from './string.js';

/**
 * All standard operators combined into a single registry.
 */
export const standardOperators: OperatorRegistry = {
  ...comparisonOperators,
  ...setOperators,
  ...booleanOperators,
  ...stringOperators,
};

/**
 * Create a merged operator registry from standard + custom operators.
 * Custom operators take precedence over standard operators with the same name.
 */
export function mergeOperators<TContext>(
  customOperators?: OperatorRegistry<TContext>
): OperatorRegistry<TContext> {
  return {
    ...standardOperators,
    ...customOperators,
  } as OperatorRegistry<TContext>;
}

/**
 * Get an operator function by name, falling back to a no-op that always fails.
 */
export function getOperator<TContext>(
  registry: OperatorRegistry<TContext>,
  operatorName: string
): OperatorFn<TContext> {
  const op = registry[operatorName];
  if (!op) {
    // Return a function that always fails for unknown operators
    return () => {
      console.warn(`Unknown operator: ${operatorName}`);
      return false;
    };
  }
  return op;
}
