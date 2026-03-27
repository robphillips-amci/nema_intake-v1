/**
 * Rule Grouping Logic
 *
 * Handles grouping of rules by their rule_logic:
 * - must_pass: All must pass for positive outcome
 * - should_pass: Warnings if they fail
 * - bonus: Extra credit for passing
 * - or_group_*: At least one in the group must pass
 */

import type { RuleResult, OrGroupResult } from './types.js';

const DEFAULT_OR_GROUP_PREFIX = 'or_group_';

/**
 * Check if a rule_logic value indicates an OR group.
 */
export function isOrGroup(ruleLogic: string, prefix = DEFAULT_OR_GROUP_PREFIX): boolean {
  return ruleLogic.startsWith(prefix);
}

/**
 * Group rule results by their OR group name.
 * Returns a map of group name -> rule results.
 */
export function groupByOrGroup(
  results: RuleResult[],
  prefix = DEFAULT_OR_GROUP_PREFIX
): Map<string, RuleResult[]> {
  const groups = new Map<string, RuleResult[]>();

  for (const result of results) {
    if (isOrGroup(result.rule_logic, prefix)) {
      const groupName = result.rule_logic;
      if (!groups.has(groupName)) {
        groups.set(groupName, []);
      }
      groups.get(groupName)!.push(result);
    }
  }

  return groups;
}

/**
 * Evaluate OR groups and return results.
 * An OR group passes if at least one rule in the group passes.
 */
export function evaluateOrGroups(
  results: RuleResult[],
  prefix = DEFAULT_OR_GROUP_PREFIX
): OrGroupResult[] {
  const groups = groupByOrGroup(results, prefix);
  const orGroupResults: OrGroupResult[] = [];

  for (const [groupName, groupResults] of groups) {
    const passingRules = groupResults.filter(r => r.passed);
    orGroupResults.push({
      group_name: groupName,
      passed: passingRules.length > 0,
      results: groupResults,
      passing_rules: passingRules.map(r => r.rule_code),
    });
  }

  return orGroupResults;
}

/**
 * Get all must_pass rules that failed.
 */
export function getMustPassFailed(results: RuleResult[]): RuleResult[] {
  return results.filter(r => r.rule_logic === 'must_pass' && !r.passed);
}

/**
 * Get all should_pass rules that failed (warnings).
 */
export function getShouldPassFailed(results: RuleResult[]): RuleResult[] {
  return results.filter(r => r.rule_logic === 'should_pass' && !r.passed);
}

/**
 * Get all bonus rules that passed.
 */
export function getBonusesPassed(results: RuleResult[]): RuleResult[] {
  return results.filter(r => r.rule_logic === 'bonus' && r.passed);
}

/**
 * Filter results to exclude OR group rules (for separate handling).
 */
export function getNonOrGroupResults(
  results: RuleResult[],
  prefix = DEFAULT_OR_GROUP_PREFIX
): RuleResult[] {
  return results.filter(r => !isOrGroup(r.rule_logic, prefix));
}

/**
 * Standard outcome resolver that implements common logic:
 * - INELIGIBLE if any must_pass fails
 * - INELIGIBLE if any OR group has no passing rules
 * - CONDITIONALLY_ELIGIBLE if should_pass fails but must_pass all pass
 * - ELIGIBLE otherwise
 */
export function createStandardOutcomeResolver<TContext>(
  outcomes: {
    eligible: string;
    ineligible: string;
    conditional?: string;
  } = { eligible: 'eligible', ineligible: 'ineligible', conditional: 'conditionally_eligible' }
) {
  return (
    results: RuleResult[],
    orGroups: OrGroupResult[],
    _context: TContext
  ): string => {
    // Check must_pass rules
    const mustPassFailed = getMustPassFailed(results);
    if (mustPassFailed.length > 0) {
      return outcomes.ineligible;
    }

    // Check OR groups
    const failedOrGroups = orGroups.filter(g => !g.passed);
    if (failedOrGroups.length > 0) {
      return outcomes.ineligible;
    }

    // Check should_pass rules (warnings -> conditional)
    const shouldPassFailed = getShouldPassFailed(results);
    if (shouldPassFailed.length > 0 && outcomes.conditional) {
      return outcomes.conditional;
    }

    return outcomes.eligible;
  };
}
