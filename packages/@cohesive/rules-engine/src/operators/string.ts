/**
 * String Operators
 *
 * Operations for string matching and pattern matching.
 */

import type { OperatorFn } from '../types.js';

/**
 * Starts with operator - checks if string starts with expected value.
 */
export const startsWith: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return String(actual).startsWith(String(expected.value));
};

/**
 * Ends with operator - checks if string ends with expected value.
 */
export const endsWith: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  return String(actual).endsWith(String(expected.value));
};

/**
 * Matches operator - checks if string matches regex pattern.
 * The expected value should be a regex pattern string.
 */
export const matches: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined || expected.value === null || expected.value === undefined) {
    return false;
  }
  try {
    const regex = new RegExp(String(expected.value));
    return regex.test(String(actual));
  } catch {
    // Invalid regex
    return false;
  }
};

/**
 * Case-insensitive equals operator.
 */
export const equalsIgnoreCase: OperatorFn = (actual, expected) => {
  if (actual === null || actual === undefined) {
    return expected.value === null || expected.value === undefined;
  }
  if (expected.value === null || expected.value === undefined) {
    return false;
  }
  return String(actual).toLowerCase() === String(expected.value).toLowerCase();
};

/**
 * Export all string operators as a registry.
 */
export const stringOperators = {
  starts_with: startsWith,
  ends_with: endsWith,
  matches,
  equals_ignore_case: equalsIgnoreCase,
};
