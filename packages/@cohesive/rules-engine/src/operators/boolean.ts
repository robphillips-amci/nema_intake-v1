/**
 * Boolean Operators
 *
 * Operations for checking boolean and null values.
 */

import type { OperatorFn } from '../types.js';

/**
 * Is true operator - checks if value is truthy.
 */
export const isTrue: OperatorFn = (actual) => {
  return actual === true || actual === 'true' || actual === 1 || actual === '1';
};

/**
 * Is false operator - checks if value is falsy.
 */
export const isFalse: OperatorFn = (actual) => {
  return actual === false || actual === 'false' || actual === 0 || actual === '0' || actual === null || actual === undefined;
};

/**
 * Is null operator - checks if value is null or undefined.
 */
export const isNull: OperatorFn = (actual) => {
  return actual === null || actual === undefined;
};

/**
 * Is not null operator - checks if value is not null and not undefined.
 */
export const isNotNull: OperatorFn = (actual) => {
  return actual !== null && actual !== undefined;
};

/**
 * Export all boolean operators as a registry.
 */
export const booleanOperators = {
  is_true: isTrue,
  is_false: isFalse,
  is_null: isNull,
  is_not_null: isNotNull,
};
