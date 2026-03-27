import { z } from 'zod';

// Required field that an entity must provide to use a capability
export const RequiredFieldSchema = z.object({
  name: z.string(),
  type: z.string(),
  description: z.string().optional(),
  optional: z.boolean().optional().default(false),
});
export type RequiredField = z.infer<typeof RequiredFieldSchema>;

// Field that a capability provides to an entity
export const ProvidedFieldSchema = z.object({
  name: z.string(),
  type: z.string(),
  description: z.string().optional(),
  managed: z.boolean().optional().default(false), // If true, capability manages this field
});
export type ProvidedField = z.infer<typeof ProvidedFieldSchema>;

// Describes how capabilities interact with each other
export const CapabilityInteractionSchema = z.object({
  capability: z.string(),
  type: z.enum(['requires', 'enhances', 'conflicts']),
  description: z.string().optional(),
});
export type CapabilityInteraction = z.infer<typeof CapabilityInteractionSchema>;

// Complete capability contract
export const CapabilityContractSchema = z.object({
  name: z.string(),
  version: z.string(),
  description: z.string(),

  requires: z.object({
    fields: z.array(RequiredFieldSchema),
  }),

  provides: z.object({
    fields: z.array(ProvidedFieldSchema),
    behaviors: z.array(z.string()),
    actions: z.array(z.string()),
  }),

  interactions: z.array(CapabilityInteractionSchema).optional(),
});
export type CapabilityContract = z.infer<typeof CapabilityContractSchema>;

// Execution context passed to capability handlers
export interface ExecutionContext {
  recordId: string;
  entityName: string;
  namespace: string;
  record: Record<string, unknown>;
  previousRecord?: Record<string, unknown>;
  user?: {
    id: string;
    roles: string[];
  };
  timestamp: Date;
  event: string;
  config: Record<string, unknown>;
}

// Field change tracking
export interface FieldChange {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

// Result from capability execution
export interface CapabilityExecutionResult {
  success: boolean;
  modifications?: Record<string, unknown>;
  scheduledActions?: ScheduledAction[];
  errors?: string[];
}

// Scheduled action for delayed capability behaviors
export interface ScheduledAction {
  capability: string;
  actionType: string;
  scheduledFor: Date;
  parameters: Record<string, unknown>;
}

// Capability handler interface
export interface CapabilityHandler {
  contract: CapabilityContract;
  onRecordCreate?(context: ExecutionContext): CapabilityExecutionResult;
  onRecordUpdate?(
    context: ExecutionContext,
    changes: FieldChange[]
  ): CapabilityExecutionResult;
  onRecordDelete?(context: ExecutionContext): CapabilityExecutionResult;
  onStateChange?(
    context: ExecutionContext,
    fromState: string,
    toState: string
  ): CapabilityExecutionResult;
  executeAction?(
    context: ExecutionContext,
    action: string,
    parameters: Record<string, unknown>
  ): Promise<CapabilityExecutionResult>;
}
