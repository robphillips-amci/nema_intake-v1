import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
} from '../schema/capability.js';

// Assignable capability contract
export const assignableContract: CapabilityContract = {
  name: 'assignment',
  version: '1.0.0',
  description: 'Enables assignment of records to users with tracking',

  requires: {
    fields: [], // No required fields - adds its own
  },

  provides: {
    fields: [
      { name: 'assigned_to', type: 'user_reference', managed: false, description: 'Currently assigned user' },
      { name: 'assigned_at', type: 'timestamp', managed: true, description: 'When assignment was made' },
      { name: 'assigned_by', type: 'user_reference', managed: true, description: 'Who made the assignment' },
      { name: 'assignment_history', type: 'string', managed: true, description: 'JSON array of past assignments' },
    ],
    behaviors: ['track_assignment', 'validate_assignment'],
    actions: ['assign', 'unassign', 'get_assignment_history'],
  },

  interactions: [
    {
      capability: 'audit',
      type: 'enhances',
      description: 'Assignment changes are tracked in audit trail',
    },
  ],
};

// Assignment history entry
export interface AssignmentEntry {
  assignedTo: string | null;
  assignedBy: string | null;
  assignedAt: Date;
  action: 'assigned' | 'unassigned' | 'reassigned';
}

// Create the assignable capability handler
export function createAssignableHandler(): CapabilityHandler {
  return {
    contract: assignableContract,

    onRecordCreate(context: ExecutionContext): CapabilityExecutionResult {
      const modifications: Record<string, unknown> = {};
      const assignedTo = context.record.assigned_to as string | undefined;

      if (assignedTo) {
        // Record is being created with an assignment
        const now = new Date();
        modifications.assigned_at = now;
        modifications.assigned_by = context.user?.id || null;
        modifications.assignment_history = JSON.stringify([
          {
            assignedTo,
            assignedBy: context.user?.id || null,
            assignedAt: now.toISOString(),
            action: 'assigned',
          },
        ]);
      } else {
        // No initial assignment
        modifications.assigned_to = null;
        modifications.assigned_at = null;
        modifications.assigned_by = null;
        modifications.assignment_history = JSON.stringify([]);
      }

      return {
        success: true,
        modifications,
      };
    },

    onRecordUpdate(
      context: ExecutionContext,
      changes: FieldChange[]
    ): CapabilityExecutionResult {
      const assignmentChange = changes.find((c) => c.field === 'assigned_to');

      if (!assignmentChange) {
        // No assignment change
        return { success: true };
      }

      const oldValue = assignmentChange.oldValue as string | null;
      const newValue = assignmentChange.newValue as string | null;
      const now = new Date();
      const modifications: Record<string, unknown> = {};

      // Determine action type
      let action: 'assigned' | 'unassigned' | 'reassigned';
      if (!oldValue && newValue) {
        action = 'assigned';
      } else if (oldValue && !newValue) {
        action = 'unassigned';
      } else {
        action = 'reassigned';
      }

      // Update assignment metadata
      if (newValue) {
        modifications.assigned_at = now;
        modifications.assigned_by = context.user?.id || null;
      } else {
        modifications.assigned_at = null;
        modifications.assigned_by = null;
      }

      // Update history
      const currentHistory = parseAssignmentHistory(
        context.previousRecord?.assignment_history as string | undefined
      );
      currentHistory.push({
        assignedTo: newValue,
        assignedBy: context.user?.id || null,
        assignedAt: now,
        action,
      });
      modifications.assignment_history = JSON.stringify(
        currentHistory.map((h) => ({
          ...h,
          assignedAt: h.assignedAt instanceof Date ? h.assignedAt.toISOString() : h.assignedAt,
        }))
      );

      return {
        success: true,
        modifications,
      };
    },

    onStateChange(
      context: ExecutionContext,
      fromState: string,
      toState: string
    ): CapabilityExecutionResult {
      // Could enforce assignment rules based on state transitions
      // For example: can't move to "in_progress" without assignment
      const config = context.config as { require_assignment_for_states?: string[] };
      const requiresAssignment = config.require_assignment_for_states || [];

      if (requiresAssignment.includes(toState)) {
        const assignedTo = context.record.assigned_to;
        if (!assignedTo) {
          return {
            success: false,
            errors: [`Cannot transition to '${toState}' without an assignment`],
          };
        }
      }

      return { success: true };
    },

    async executeAction(
      context: ExecutionContext,
      action: string,
      parameters: Record<string, unknown>
    ): Promise<CapabilityExecutionResult> {
      switch (action) {
        case 'assign': {
          const userId = parameters.user_id as string;
          if (!userId) {
            return {
              success: false,
              errors: ['user_id is required for assign action'],
            };
          }

          // Validate assignment rules if configured
          const config = context.config as { assignment_rules?: string[] };
          const validationResult = validateAssignmentRules(
            userId,
            context.record,
            config.assignment_rules || []
          );

          if (!validationResult.valid) {
            return {
              success: false,
              errors: validationResult.errors,
            };
          }

          const now = new Date();
          const currentHistory = parseAssignmentHistory(
            context.record.assignment_history as string | undefined
          );
          const previousAssignee = context.record.assigned_to as string | null;

          currentHistory.push({
            assignedTo: userId,
            assignedBy: context.user?.id || null,
            assignedAt: now,
            action: previousAssignee ? 'reassigned' : 'assigned',
          });

          return {
            success: true,
            modifications: {
              assigned_to: userId,
              assigned_at: now,
              assigned_by: context.user?.id || null,
              assignment_history: JSON.stringify(
                currentHistory.map((h) => ({
                  ...h,
                  assignedAt: h.assignedAt instanceof Date ? h.assignedAt.toISOString() : h.assignedAt,
                }))
              ),
            },
          };
        }

        case 'unassign': {
          const now = new Date();
          const currentHistory = parseAssignmentHistory(
            context.record.assignment_history as string | undefined
          );

          currentHistory.push({
            assignedTo: null,
            assignedBy: context.user?.id || null,
            assignedAt: now,
            action: 'unassigned',
          });

          return {
            success: true,
            modifications: {
              assigned_to: null,
              assigned_at: null,
              assigned_by: null,
              assignment_history: JSON.stringify(
                currentHistory.map((h) => ({
                  ...h,
                  assignedAt: h.assignedAt instanceof Date ? h.assignedAt.toISOString() : h.assignedAt,
                }))
              ),
            },
          };
        }

        case 'get_assignment_history': {
          const history = parseAssignmentHistory(
            context.record.assignment_history as string | undefined
          );

          return {
            success: true,
            modifications: {
              _actionResult: {
                action: 'get_assignment_history',
                history,
              },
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

// Parse assignment history from JSON string
function parseAssignmentHistory(historyJson: string | undefined): AssignmentEntry[] {
  if (!historyJson) {
    return [];
  }
  try {
    const parsed = JSON.parse(historyJson) as Array<{
      assignedTo: string | null;
      assignedBy: string | null;
      assignedAt: string;
      action: 'assigned' | 'unassigned' | 'reassigned';
    }>;
    return parsed.map((entry) => ({
      ...entry,
      assignedAt: new Date(entry.assignedAt),
    }));
  } catch {
    return [];
  }
}

// Validate assignment against configured rules
function validateAssignmentRules(
  userId: string,
  record: Record<string, unknown>,
  rules: string[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const rule of rules) {
    switch (rule) {
      case 'jurisdiction_based':
        // In a real implementation, this would check if the user
        // has permission for the record's jurisdiction
        // For now, we'll just validate the user ID format
        if (!userId || userId.trim() === '') {
          errors.push('Invalid user ID for jurisdiction-based assignment');
        }
        break;

      case 'role_based':
        // Would check user roles against allowed roles
        break;

      case 'workload_balanced':
        // Would check user's current workload
        break;

      default:
        // Unknown rule - skip
        break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Singleton handler instance
let handlerInstance: CapabilityHandler | null = null;

export function getAssignableHandler(): CapabilityHandler {
  if (!handlerInstance) {
    handlerInstance = createAssignableHandler();
  }
  return handlerInstance;
}
