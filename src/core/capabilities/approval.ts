import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
} from '../schema/capability.js';

// Approval capability contract
export const approvalCapableContract: CapabilityContract = {
  name: 'approval',
  version: '1.0.0',
  description: 'Requires sign-off before certain state transitions can proceed',

  requires: {
    fields: [
      { name: 'state', type: 'string', optional: false, description: 'Entity must have a state field' },
    ],
  },

  provides: {
    fields: [
      { name: 'approval_state', type: 'string', managed: true, description: 'Current approval status: pending, approved, rejected' },
      { name: 'approved_by', type: 'user_reference', managed: true, description: 'User who approved' },
      { name: 'approved_at', type: 'timestamp', managed: true, description: 'When approval was granted' },
      { name: 'approval_requested_at', type: 'timestamp', managed: true, description: 'When approval was requested' },
      { name: 'approval_requested_by', type: 'user_reference', managed: true, description: 'Who requested approval' },
      { name: 'rejection_reason', type: 'string', managed: true, description: 'Reason for rejection if rejected' },
    ],
    behaviors: ['block_transition_until_approved', 'track_approval'],
    actions: ['approve', 'reject', 'request_approval'],
  },

  interactions: [
    {
      capability: 'escalation',
      type: 'conflicts',
      description: 'Escalation may fire while approval is pending',
    },
    {
      capability: 'sla',
      type: 'conflicts',
      description: 'SLA timer may run while approval is pending',
    },
    {
      capability: 'audit',
      type: 'enhances',
      description: 'Approval actions are tracked in audit trail',
    },
  ],
};

// Approval configuration
export interface ApprovalConfig {
  blocks_transitions_to?: string[];  // states that require approval to enter
  approver_roles?: string[];         // roles that can approve
  auto_request_on_transition_to?: string[]; // auto-request approval when entering these states
}

// Create the approval capability handler
export function createApprovalHandler(): CapabilityHandler {
  return {
    contract: approvalCapableContract,

    onRecordCreate(context: ExecutionContext): CapabilityExecutionResult {
      const config = (context.config || {}) as Partial<ApprovalConfig>;
      const modifications: Record<string, unknown> = {};

      // Initialize approval fields
      modifications.approval_state = null;
      modifications.approved_by = null;
      modifications.approved_at = null;
      modifications.approval_requested_at = null;
      modifications.approval_requested_by = null;
      modifications.rejection_reason = null;

      // Check if initial state requires approval auto-request
      const initialState = context.record.state as string | undefined;
      if (initialState && config.auto_request_on_transition_to?.includes(initialState)) {
        modifications.approval_state = 'pending';
        modifications.approval_requested_at = new Date();
        modifications.approval_requested_by = context.user?.id || null;
      }

      return {
        success: true,
        modifications,
      };
    },

    onRecordUpdate(
      context: ExecutionContext,
      _changes: FieldChange[]
    ): CapabilityExecutionResult {
      // Approval state changes are handled via actions
      return { success: true };
    },

    onStateChange(
      context: ExecutionContext,
      fromState: string,
      toState: string
    ): CapabilityExecutionResult {
      const config = (context.config || {}) as Partial<ApprovalConfig>;
      const blockedStates = config.blocks_transitions_to || [];
      const autoRequestStates = config.auto_request_on_transition_to || [];

      // Check if this transition requires approval
      if (blockedStates.includes(toState)) {
        const approvalState = context.record.approval_state as string | undefined;

        if (approvalState === 'approved') {
          // Approval granted, allow transition and reset for next time
          return {
            success: true,
            modifications: {
              approval_state: null,
              approved_by: null,
              approved_at: null,
              approval_requested_at: null,
              approval_requested_by: null,
              rejection_reason: null,
            },
          };
        }

        if (approvalState === 'rejected') {
          return {
            success: false,
            errors: [`Transition to '${toState}' blocked - approval was rejected`],
          };
        }

        // Not approved - block the transition
        return {
          success: false,
          errors: [`Transition to '${toState}' requires approval. Current approval state: ${approvalState || 'not requested'}`],
        };
      }

      // Check if entering a state that auto-requests approval
      if (autoRequestStates.includes(toState)) {
        return {
          success: true,
          modifications: {
            approval_state: 'pending',
            approval_requested_at: new Date(),
            approval_requested_by: context.user?.id || null,
          },
        };
      }

      return { success: true };
    },

    async executeAction(
      context: ExecutionContext,
      action: string,
      parameters: Record<string, unknown>
    ): Promise<CapabilityExecutionResult> {
      const config = (context.config || {}) as Partial<ApprovalConfig>;

      switch (action) {
        case 'request_approval': {
          const currentState = context.record.approval_state as string | undefined;

          if (currentState === 'pending') {
            return {
              success: false,
              errors: ['Approval is already pending'],
            };
          }

          if (currentState === 'approved') {
            return {
              success: false,
              errors: ['Record is already approved'],
            };
          }

          return {
            success: true,
            modifications: {
              approval_state: 'pending',
              approval_requested_at: new Date(),
              approval_requested_by: context.user?.id || null,
              rejection_reason: null,
            },
          };
        }

        case 'approve': {
          const currentState = context.record.approval_state as string | undefined;

          if (currentState !== 'pending') {
            return {
              success: false,
              errors: [`Cannot approve - current approval state is '${currentState || 'none'}', expected 'pending'`],
            };
          }

          // Validate approver role if configured
          if (config.approver_roles && config.approver_roles.length > 0) {
            const userRoles = context.user?.roles || [];
            const hasRole = config.approver_roles.some(role => userRoles.includes(role));

            if (!hasRole) {
              return {
                success: false,
                errors: [`User does not have required approver role. Required: ${config.approver_roles.join(', ')}`],
              };
            }
          }

          return {
            success: true,
            modifications: {
              approval_state: 'approved',
              approved_by: context.user?.id || null,
              approved_at: new Date(),
              rejection_reason: null,
            },
          };
        }

        case 'reject': {
          const currentState = context.record.approval_state as string | undefined;

          if (currentState !== 'pending') {
            return {
              success: false,
              errors: [`Cannot reject - current approval state is '${currentState || 'none'}', expected 'pending'`],
            };
          }

          // Validate approver role if configured
          if (config.approver_roles && config.approver_roles.length > 0) {
            const userRoles = context.user?.roles || [];
            const hasRole = config.approver_roles.some(role => userRoles.includes(role));

            if (!hasRole) {
              return {
                success: false,
                errors: [`User does not have required approver role. Required: ${config.approver_roles.join(', ')}`],
              };
            }
          }

          const reason = parameters.reason as string | undefined;

          return {
            success: true,
            modifications: {
              approval_state: 'rejected',
              rejection_reason: reason || 'No reason provided',
            },
          };
        }

        default:
          return {
            success: false,
            errors: [`Unknown action: ${action}`],
          };
      }
    },
  };
}

// Check if approval is pending (used by other capabilities for conflict resolution)
export function isApprovalPending(record: Record<string, unknown>): boolean {
  return record.approval_state === 'pending';
}

// Check if record is approved
export function isApproved(record: Record<string, unknown>): boolean {
  return record.approval_state === 'approved';
}

// Singleton handler instance
let handlerInstance: CapabilityHandler | null = null;

export function getApprovalHandler(): CapabilityHandler {
  if (!handlerInstance) {
    handlerInstance = createApprovalHandler();
  }
  return handlerInstance;
}
