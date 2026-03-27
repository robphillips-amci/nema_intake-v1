import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
  ScheduledAction,
} from '../schema/capability.js';

// Escalation capability contract
export const escalationContract: CapabilityContract = {
  name: 'escalation',
  version: '1.0.0',
  description: 'Automatically escalates records that remain unassigned past a threshold',

  requires: {
    fields: [
      { name: 'assigned_to', type: 'user_reference', optional: true, description: 'Used to check if record is assigned' },
    ],
  },

  provides: {
    fields: [
      { name: 'escalation_scheduled_at', type: 'timestamp', managed: true, description: 'When escalation timer was started' },
      { name: 'escalation_due_at', type: 'timestamp', managed: true, description: 'When escalation will trigger' },
      { name: 'escalation_status', type: 'string', managed: true, description: 'pending, cancelled, escalated' },
      { name: 'escalated_to', type: 'string', managed: true, description: 'Role or user escalated to' },
      { name: 'escalated_at', type: 'timestamp', managed: true, description: 'When escalation occurred' },
    ],
    behaviors: ['schedule_escalation', 'cancel_on_assignment', 'auto_escalate'],
    actions: ['check_escalation', 'escalate_now', 'cancel_escalation'],
  },

  interactions: [
    {
      capability: 'assignment',
      type: 'requires',
      description: 'Monitors assignment status to cancel escalation',
    },
    {
      capability: 'audit',
      type: 'enhances',
      description: 'Escalation events are tracked in audit trail',
    },
  ],
};

// Escalation configuration from manifest
export interface EscalationConfig {
  threshold_minutes: number;
  escalate_to: string; // e.g., "role:regional_coordinator" or "user:admin"
  auto_escalate?: boolean;
}

const DEFAULT_CONFIG: EscalationConfig = {
  threshold_minutes: 15,
  escalate_to: 'role:supervisor',
  auto_escalate: true,
};

// Create the escalation capability handler
export function createEscalationHandler(): CapabilityHandler {
  return {
    contract: escalationContract,

    onRecordCreate(context: ExecutionContext): CapabilityExecutionResult {
      const config = { ...DEFAULT_CONFIG, ...context.config } as EscalationConfig;
      const assignedTo = context.record.assigned_to;

      // If already assigned, no escalation needed
      if (assignedTo) {
        return {
          success: true,
          modifications: {
            escalation_status: 'not_needed',
            escalation_scheduled_at: null,
            escalation_due_at: null,
          },
        };
      }

      // Schedule escalation
      const now = new Date();
      const dueAt = new Date(now.getTime() + config.threshold_minutes * 60 * 1000);

      const scheduledActions: ScheduledAction[] = [
        {
          capability: 'escalation',
          actionType: 'check_escalation',
          scheduledFor: dueAt,
          parameters: {
            escalate_to: config.escalate_to,
            auto_escalate: config.auto_escalate,
          },
        },
      ];

      return {
        success: true,
        modifications: {
          escalation_scheduled_at: now,
          escalation_due_at: dueAt,
          escalation_status: 'pending',
        },
        scheduledActions,
      };
    },

    onRecordUpdate(
      context: ExecutionContext,
      changes: FieldChange[]
    ): CapabilityExecutionResult {
      const assignmentChange = changes.find((c) => c.field === 'assigned_to');
      const currentStatus = context.record.escalation_status as string | undefined;

      // If assignment changed and escalation was pending, cancel it
      if (assignmentChange && currentStatus === 'pending') {
        const newAssignee = assignmentChange.newValue;

        if (newAssignee) {
          // Record got assigned - cancel escalation
          return {
            success: true,
            modifications: {
              escalation_status: 'cancelled',
              escalation_due_at: null,
            },
          };
        }
      }

      // If assignment was removed and no escalation pending, schedule one
      if (assignmentChange && !assignmentChange.newValue && currentStatus !== 'pending') {
        const config = { ...DEFAULT_CONFIG, ...context.config } as EscalationConfig;
        const now = new Date();
        const dueAt = new Date(now.getTime() + config.threshold_minutes * 60 * 1000);

        return {
          success: true,
          modifications: {
            escalation_scheduled_at: now,
            escalation_due_at: dueAt,
            escalation_status: 'pending',
          },
          scheduledActions: [
            {
              capability: 'escalation',
              actionType: 'check_escalation',
              scheduledFor: dueAt,
              parameters: {
                escalate_to: config.escalate_to,
                auto_escalate: config.auto_escalate,
              },
            },
          ],
        };
      }

      return { success: true };
    },

    onStateChange(
      context: ExecutionContext,
      fromState: string,
      toState: string
    ): CapabilityExecutionResult {
      // Cancel escalation if record moves to a terminal state
      const terminalStates = ['fulfilled', 'closed', 'cancelled'];
      const currentStatus = context.record.escalation_status as string | undefined;

      if (terminalStates.includes(toState) && currentStatus === 'pending') {
        return {
          success: true,
          modifications: {
            escalation_status: 'cancelled',
            escalation_due_at: null,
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
      switch (action) {
        case 'check_escalation': {
          const currentStatus = context.record.escalation_status as string | undefined;
          const assignedTo = context.record.assigned_to;

          // If already assigned or not pending, do nothing
          if (assignedTo || currentStatus !== 'pending') {
            return { success: true };
          }

          const autoEscalate = parameters.auto_escalate !== false;
          const escalateTo = parameters.escalate_to as string || 'role:supervisor';

          if (autoEscalate) {
            // Perform the escalation
            const now = new Date();
            return {
              success: true,
              modifications: {
                escalation_status: 'escalated',
                escalated_to: escalateTo,
                escalated_at: now,
              },
            };
          } else {
            // Just mark as overdue, don't auto-assign
            return {
              success: true,
              modifications: {
                escalation_status: 'overdue',
              },
            };
          }
        }

        case 'escalate_now': {
          const config = context.config as Partial<EscalationConfig>;
          const escalateTo = (parameters.escalate_to as string) ||
                            config.escalate_to ||
                            'role:supervisor';
          const now = new Date();

          return {
            success: true,
            modifications: {
              escalation_status: 'escalated',
              escalated_to: escalateTo,
              escalated_at: now,
              escalation_due_at: null,
            },
          };
        }

        case 'cancel_escalation': {
          const currentStatus = context.record.escalation_status as string | undefined;

          if (currentStatus !== 'pending') {
            return {
              success: false,
              errors: ['Can only cancel pending escalations'],
            };
          }

          return {
            success: true,
            modifications: {
              escalation_status: 'cancelled',
              escalation_due_at: null,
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

// Singleton handler instance
let handlerInstance: CapabilityHandler | null = null;

export function getEscalationHandler(): CapabilityHandler {
  if (!handlerInstance) {
    handlerInstance = createEscalationHandler();
  }
  return handlerInstance;
}
