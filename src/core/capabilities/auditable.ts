import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
} from '../schema/capability.js';
import type { StoredTrace } from '../../infrastructure/storage/traces.js';
import { getTracesForRecord } from '../../infrastructure/storage/traces.js';

// Auditable capability contract
export const auditableContract: CapabilityContract = {
  name: 'audit',
  version: '1.0.0',
  description: 'Tracks all changes to records with full history',

  requires: {
    fields: [], // No required fields - works on any entity
  },

  provides: {
    fields: [
      { name: 'created_at', type: 'timestamp', managed: true, description: 'When the record was created' },
      { name: 'created_by', type: 'user_reference', managed: true, description: 'Who created the record' },
      { name: 'updated_at', type: 'timestamp', managed: true, description: 'When the record was last updated' },
      { name: 'updated_by', type: 'user_reference', managed: true, description: 'Who last updated the record' },
    ],
    behaviors: ['track_changes', 'maintain_audit_fields'],
    actions: ['get_history'],
  },
};

// Audit history entry
export interface AuditEntry {
  timestamp: Date;
  event: string;
  userId: string | null;
  changes: FieldChange[];
  summary: string;
}

// Convert traces to audit history
function tracesToAuditHistory(traces: StoredTrace[]): AuditEntry[] {
  return traces.map((trace) => {
    // Extract field changes from trace entries
    const changes: FieldChange[] = [];
    for (const entry of trace.entries) {
      if (entry.action?.parameters?.changes) {
        const entryChanges = entry.action.parameters.changes as FieldChange[];
        changes.push(...entryChanges);
      }
    }

    return {
      timestamp: trace.timestamp,
      event: trace.event,
      userId: trace.userId,
      changes,
      summary: trace.summary || `${trace.event} operation`,
    };
  });
}

// Create the auditable capability handler
export function createAuditableHandler(): CapabilityHandler {
  return {
    contract: auditableContract,

    onRecordCreate(context: ExecutionContext): CapabilityExecutionResult {
      const now = new Date();
      const userId = context.user?.id || null;

      // Set managed audit fields
      const modifications: Record<string, unknown> = {
        created_at: now,
        created_by: userId,
        updated_at: now,
        updated_by: userId,
      };

      return {
        success: true,
        modifications,
      };
    },

    onRecordUpdate(
      context: ExecutionContext,
      changes: FieldChange[]
    ): CapabilityExecutionResult {
      const now = new Date();
      const userId = context.user?.id || null;

      // Update managed audit fields
      const modifications: Record<string, unknown> = {
        updated_at: now,
        updated_by: userId,
      };

      return {
        success: true,
        modifications,
      };
    },

    onRecordDelete(context: ExecutionContext): CapabilityExecutionResult {
      // Auditable doesn't block deletion, just allows it to be tracked
      return {
        success: true,
      };
    },

    onStateChange(
      context: ExecutionContext,
      fromState: string,
      toState: string
    ): CapabilityExecutionResult {
      const now = new Date();
      const userId = context.user?.id || null;

      // Update timestamp on state change
      const modifications: Record<string, unknown> = {
        updated_at: now,
        updated_by: userId,
      };

      return {
        success: true,
        modifications,
      };
    },

    async executeAction(
      context: ExecutionContext,
      action: string,
      parameters: Record<string, unknown>
    ): Promise<CapabilityExecutionResult> {
      if (action === 'get_history') {
        const limit = (parameters.limit as number) || 100;
        const offset = (parameters.offset as number) || 0;

        try {
          const traces = await getTracesForRecord(context.recordId, { limit, offset });
          const history = tracesToAuditHistory(traces);

          return {
            success: true,
            modifications: {
              _actionResult: {
                action: 'get_history',
                history,
              },
            },
          };
        } catch (error) {
          return {
            success: false,
            errors: [error instanceof Error ? error.message : 'Failed to get history'],
          };
        }
      }

      return {
        success: false,
        errors: [`Unknown action: ${action}`],
      };
    },
  };
}

// Singleton handler instance
let handlerInstance: CapabilityHandler | null = null;

export function getAuditableHandler(): CapabilityHandler {
  if (!handlerInstance) {
    handlerInstance = createAuditableHandler();
  }
  return handlerInstance;
}
