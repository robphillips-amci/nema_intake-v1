/**
 * Approval Record
 *
 * Tracks approval requests and decisions.
 * ALL deployments create a record (for audit). Only some require review.
 */

import type { EntityManifest } from '../../schema/manifest.js';

export type ApprovalStatus = 'auto_approved' | 'pending' | 'approved' | 'rejected';

export interface ApprovalRecord {
  id: string;
  pipeline_id: string;

  // What's being approved
  manifest: EntityManifest;
  diff_summary: string;

  // Request info
  requested_by: string;
  requested_at: Date;
  reason_for_request: string;

  // Approval decision
  status: ApprovalStatus;
  requires_human_review: boolean;
  policy_triggered?: string;

  // Review (if required)
  reviewed_by?: string;
  reviewed_at?: Date;
  rejection_reason?: string;

  // Risk assessment
  risk_level: 'low' | 'medium' | 'high';
}

// In-memory storage (would be database in production)
const approvalRecords = new Map<string, ApprovalRecord>();

function generateApprovalId(): string {
  return `approval-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
}

/**
 * Create an approval record.
 */
export function createApprovalRecord(
  pipelineId: string,
  manifest: EntityManifest,
  requestedBy: string,
  options: {
    requires_human_review: boolean;
    policy_triggered?: string;
    reason?: string;
  }
): ApprovalRecord {
  const record: ApprovalRecord = {
    id: generateApprovalId(),
    pipeline_id: pipelineId,
    manifest,
    diff_summary: `Create entity "${manifest.entity}" with ${manifest.fields?.length || 0} fields`,
    requested_by: requestedBy,
    requested_at: new Date(),
    reason_for_request: options.reason || 'Entity creation',
    status: options.requires_human_review ? 'pending' : 'auto_approved',
    requires_human_review: options.requires_human_review,
    policy_triggered: options.policy_triggered,
    risk_level: assessRisk(manifest, options.requires_human_review),
  };

  approvalRecords.set(record.id, record);
  return record;
}

/**
 * Approve a pending request.
 */
export function approveRequest(approvalId: string, reviewedBy: string): ApprovalRecord {
  const record = approvalRecords.get(approvalId);
  if (!record) throw new Error(`Approval record not found: ${approvalId}`);
  if (record.status !== 'pending') throw new Error(`Cannot approve: status is ${record.status}`);

  record.status = 'approved';
  record.reviewed_by = reviewedBy;
  record.reviewed_at = new Date();

  return record;
}

/**
 * Reject a pending request.
 */
export function rejectRequest(approvalId: string, reviewedBy: string, reason: string): ApprovalRecord {
  const record = approvalRecords.get(approvalId);
  if (!record) throw new Error(`Approval record not found: ${approvalId}`);
  if (record.status !== 'pending') throw new Error(`Cannot reject: status is ${record.status}`);

  record.status = 'rejected';
  record.reviewed_by = reviewedBy;
  record.reviewed_at = new Date();
  record.rejection_reason = reason;

  return record;
}

/**
 * Get approval record by ID.
 */
export function getApprovalRecord(approvalId: string): ApprovalRecord | undefined {
  return approvalRecords.get(approvalId);
}

/**
 * Get approval record by pipeline ID.
 */
export function getApprovalByPipeline(pipelineId: string): ApprovalRecord | undefined {
  for (const record of approvalRecords.values()) {
    if (record.pipeline_id === pipelineId) return record;
  }
  return undefined;
}

/**
 * List pending approvals.
 */
export function listPendingApprovals(): ApprovalRecord[] {
  return Array.from(approvalRecords.values()).filter((r) => r.status === 'pending');
}

/**
 * List all approvals (for audit).
 */
export function listAllApprovals(options?: { limit?: number }): ApprovalRecord[] {
  const all = Array.from(approvalRecords.values()).sort(
    (a, b) => b.requested_at.getTime() - a.requested_at.getTime()
  );
  return options?.limit ? all.slice(0, options.limit) : all;
}

/**
 * Simple risk assessment.
 */
function assessRisk(manifest: EntityManifest, requiresReview: boolean): 'low' | 'medium' | 'high' {
  if (manifest.namespace === 'system') return 'high';
  if (requiresReview) return 'medium';
  if ((manifest.fields?.length || 0) > 10) return 'medium';
  return 'low';
}
