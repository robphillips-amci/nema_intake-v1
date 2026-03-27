/**
 * Approval Policy
 *
 * Determines whether a manifest change requires human approval.
 * Most changes auto-approve (audit captured). Sensitive changes route to approver.
 */

import type { EntityManifest } from '../../schema/manifest.js';

export interface ApprovalDecision {
  requires_approval: boolean;
  reason?: string;
  approver_role?: string;
}

export interface ApprovalPolicy {
  name: string;
  check: (manifest: EntityManifest) => ApprovalDecision | null;
}

/**
 * Built-in policies. Add more as needed.
 */
const POLICIES: ApprovalPolicy[] = [
  // System namespace requires admin approval
  {
    name: 'system_namespace',
    check: (m) =>
      m.namespace === 'system'
        ? { requires_approval: true, reason: 'System namespace entities require admin approval', approver_role: 'admin' }
        : null,
  },

  // Entities starting with "Admin" or "Audit" require approval
  {
    name: 'sensitive_entity_names',
    check: (m) =>
      /^(Admin|Audit|Security|Permission)/i.test(m.entity)
        ? { requires_approval: true, reason: `Entity name "${m.entity}" suggests sensitive functionality`, approver_role: 'admin' }
        : null,
  },

  // Approval capability requires approval (meta!)
  {
    name: 'approval_capability',
    check: (m) =>
      m.capabilities?.some((c) => c.capability === 'approval')
        ? { requires_approval: true, reason: 'Adding approval capability requires approval', approver_role: 'admin' }
        : null,
  },

  // More than 20 fields might indicate complexity worth reviewing
  {
    name: 'large_entity',
    check: (m) =>
      m.fields?.length > 20
        ? { requires_approval: true, reason: `Entity has ${m.fields.length} fields - review for complexity`, approver_role: 'reviewer' }
        : null,
  },
];

/**
 * Check if a manifest requires approval.
 * Returns null if auto-approved, or ApprovalDecision if needs review.
 */
export function checkApprovalRequired(manifest: EntityManifest): ApprovalDecision | null {
  for (const policy of POLICIES) {
    const decision = policy.check(manifest);
    if (decision?.requires_approval) {
      return decision;
    }
  }
  return null; // Auto-approved
}

/**
 * Register a custom policy.
 */
export function registerPolicy(policy: ApprovalPolicy): void {
  POLICIES.push(policy);
}

/**
 * List all active policies.
 */
export function listPolicies(): ApprovalPolicy[] {
  return [...POLICIES];
}
