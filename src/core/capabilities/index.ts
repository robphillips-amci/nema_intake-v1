// Capability registry
export {
  registerCapability,
  getCapability,
  hasCapability,
  listCapabilities,
  getCapabilityContract,
  executeCapabilityHook,
} from './registry.js';

export { clearCapabilities as clearRegistry } from './registry.js';

export type {
  CapabilityExecutionOptions,
  CapabilityExecutionOutput,
} from './registry.js';

// Auditable capability
export {
  auditableContract,
  createAuditableHandler,
  getAuditableHandler,
} from './auditable.js';

export type { AuditEntry } from './auditable.js';

// Assignable capability
export {
  assignableContract,
  createAssignableHandler,
  getAssignableHandler,
} from './assignable.js';

export type { AssignmentEntry } from './assignable.js';

// Escalation capability
export {
  escalationContract,
  createEscalationHandler,
  getEscalationHandler,
} from './escalation.js';

export type { EscalationConfig } from './escalation.js';

// Approval capability
export {
  approvalCapableContract,
  createApprovalHandler,
  getApprovalHandler,
  isApprovalPending,
  isApproved,
} from './approval.js';

export type { ApprovalConfig } from './approval.js';

// SLA capability
export {
  slaCapableContract,
  createSlaHandler,
  getSlaHandler,
  isSlaPaused,
  isSlaBreached,
  getSlaRemainingMinutes,
} from './sla.js';

export type { SlaConfig } from './sla.js';

// Initialize all built-in capabilities
import { registerCapability, clearCapabilities as clearRegistry } from './registry.js';
import { getAuditableHandler } from './auditable.js';
import { getAssignableHandler } from './assignable.js';
import { getEscalationHandler } from './escalation.js';
import { getApprovalHandler } from './approval.js';
import { getSlaHandler } from './sla.js';

let initialized = false;

export function initializeCapabilities(): void {
  if (initialized) return;

  registerCapability(getAuditableHandler());
  registerCapability(getAssignableHandler());
  registerCapability(getEscalationHandler());
  registerCapability(getApprovalHandler());
  registerCapability(getSlaHandler());

  initialized = true;
}

export function resetCapabilities(): void {
  clearRegistry();
  initialized = false;
}

// Clear all capabilities and reset initialization state
export function clearCapabilities(): void {
  clearRegistry();
  initialized = false;
}
