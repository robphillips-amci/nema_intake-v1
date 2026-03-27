/**
 * Set Operators
 *
 * Operations for checking membership in sets/arrays.
 */

import type { OperatorFn } from '../types.js';

/**
 * In operator - checks if actual value is in the expected values array.
 */
export const inSet: OperatorFn = (actual, expected) => {
  if (!expected.values || !Array.isArray(expected.values)) {
    return false;
  }
  if (actual === null || actual === undefined) {
    return false;
  }
  // Compare as strings for consistency
  return expected.values.map(String).includes(String(actual));
};

/**
 * Not in operator - checks if actual value is NOT in the expected values array.
 */
export const notIn: OperatorFn = (actual, expected) => {
  if (!expected.values || !Array.isArray(expected.values)) {
    return true; // If no values specified, anything passes "not in"
  }
  if (actual === null || actual === undefined) {
    return true; // null/undefined is not in any set
  }
  return !expected.values.map(String).includes(String(actual));
};

/**
 * Contains operator - checks if actual array contains the expected value.
 * Useful when the field is an array.
 */
export const contains: OperatorFn = (actual, expected) => {
  if (!Array.isArray(actual)) {
    return false;
  }
  if (expected.value === null || expected.value === undefined) {
    return false;
  }
  return actual.map(String).includes(String(expected.value));
};

/**
 * Not contains operator - checks if actual array does NOT contain the expected value.
 */
export const notContains: OperatorFn = (actual, expected) => {
  if (!Array.isArray(actual)) {
    return true; // Non-arrays don't contain anything
  }
  if (expected.value === null || expected.value === undefined) {
    return true;
  }
  return !actual.map(String).includes(String(expected.value));
};

/**
 * Intersects operator - checks if actual array has any common elements with expected values.
 */
export const intersects: OperatorFn = (actual, expected) => {
  if (!Array.isArray(actual) || !expected.values || !Array.isArray(expected.values)) {
    return false;
  }
  const actualSet = new Set(actual.map(String));
  return expected.values.some(v => actualSet.has(String(v)));
};

/**
 * Export all set operators as a registry.
 */
export const setOperators = {
  in: inSet,
  not_in: notIn,
  contains,
  not_contains: notContains,
  intersects,
};
