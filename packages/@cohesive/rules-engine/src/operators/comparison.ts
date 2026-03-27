/**
 * Comparison Operators
 *
 * Standard comparison operations for numeric and string values.
 */

import type { OperatorFn } from '../types.js';

/**
 * Equals operator - checks if actual value equals expected value.
 * Performs string comparison for consistency.
 */
export const equals: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined) {
    return expected.value === null || expected.value === undefined;
  }
  return String(actual) === String(expected.value);
};

/**
 * Not equals operator - checks if actual value does not equal expected value.
 */
export const notEquals: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined) {
    return expected.value !== null && expected.value !== undefined;
  }
  return String(actual) !== String(expected.value);
};

/**
 * Greater than operator - checks if actual value is greater than expected.
 */
export const greaterThan: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return Number(actual) > Number(expected.value);
};

/**
 * Greater than or equal operator.
 */
export const greaterThanOrEqual: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return Number(actual) >= Number(expected.value);
};

/**
 * Less than operator.
 */
export const lessThan: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return Number(actual) < Number(expected.value);
};

/**
 * Less than or equal operator.
 */
export const lessThanOrEqual: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return Number(actual) <= Number(expected.value);
};

/**
 * Between operator - checks if value is within a range (inclusive).
 */
export const between: OperatorFn = (actual, expected) => {
  if (
    actual === null ||
    actual === undefined ||
    expected.value_min === null ||
    expected.value_min === undefined ||
    expected.value_max === null ||
    expected.value_max === undefined
  ) {
    return false;
  }
  const num = Number(actual);
  return num >= Number(expected.value_min) && num <= Number(expected.value_max);
};

/**
 * Export all comparison operators as a registry.
 */
export const comparisonOperators = {
  equals,
  not_equals: notEquals,
  greater_than: greaterThan,
  greater_than_or_equal: greaterThanOrEqual,
  less_than: lessThan,
  less_than_or_equal: lessThanOrEqual,
  between,
};
