import { z } from 'zod';

// Types of entries in an execution trace
export const TraceEntryType = z.enum([
  'capability_evaluated',
  'capability_activated',
  'capability_skipped',
  'condition_checked',
  'action_executed',
  'action_scheduled',
  'action_failed',
  'state_changed',
  'validation_passed',
  'validation_failed',
]);
export type TraceEntryType = z.infer<typeof TraceEntryType>;

// Action result status
export const ActionResultStatus = z.enum([
  'success',
  'failure',
  'scheduled',
  'skipped',
]);
export type ActionResultStatus = z.infer<typeof ActionResultStatus>;

// Condition evaluation details
export const ConditionEvaluationSchema = z.object({
  expression: z.string(),
  values: z.record(z.string(), z.any()),
  result: z.boolean(),
});
export type ConditionEvaluation = z.infer<typeof ConditionEvaluationSchema>;

// Action execution details
export const ActionDetailsSchema = z.object({
  type: z.string(),
  parameters: z.record(z.string(), z.any()),
  result: ActionResultStatus.optional(),
  error: z.string().optional(),
  scheduledFor: z.date().optional(),
});
export type ActionDetails = z.infer<typeof ActionDetailsSchema>;

// Single entry in an execution trace
export const TraceEntrySchema = z.object({
  timestamp: z.date(),
  type: TraceEntryType,
  capability: z.string().optional(),
  detail: z.string(),
  condition: ConditionEvaluationSchema.optional(),
  action: ActionDetailsSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});
export type TraceEntry = z.infer<typeof TraceEntrySchema>;

// Complete execution trace for an event
export const ExecutionTraceSchema = z.object({
  id: z.string().uuid(),
  recordId: z.string().uuid(),
  entityName: z.string(),
  namespace: z.string(),
  event: z.string(),
  timestamp: z.date(),
  entries: z.array(TraceEntrySchema),
  durationMs: z.number().optional(),
  userId: z.string().optional(),
  summary: z.string().optional(),
});
export type ExecutionTrace = z.infer<typeof ExecutionTraceSchema>;

// Helper to create a trace entry
export function createTraceEntry(
  type: TraceEntryType,
  detail: string,
  options?: {
    capability?: string;
    condition?: ConditionEvaluation;
    action?: ActionDetails;
    metadata?: Record<string, unknown>;
  }
): TraceEntry {
  return {
    timestamp: new Date(),
    type,
    detail,
    ...options,
  };
}

// Helper to create an execution trace
export function createExecutionTrace(
  recordId: string,
  entityName: string,
  namespace: string,
  event: string,
  options?: {
    userId?: string;
  }
): ExecutionTrace {
  return {
    id: crypto.randomUUID(),
    recordId,
    entityName,
    namespace,
    event,
    timestamp: new Date(),
    entries: [],
    userId: options?.userId,
  };
}

// Trace builder for fluent API
export class TraceBuilder {
  private trace: ExecutionTrace;
  private startTime: number;

  constructor(
    recordId: string,
    entityName: string,
    namespace: string,
    event: string,
    userId?: string
  ) {
    this.startTime = Date.now();
    this.trace = createExecutionTrace(recordId, entityName, namespace, event, {
      userId,
    });
  }

  addEntry(entry: TraceEntry): this {
    this.trace.entries.push(entry);
    return this;
  }

  capabilityEvaluated(capability: string, detail: string): this {
    return this.addEntry(
      createTraceEntry('capability_evaluated', detail, { capability })
    );
  }

  capabilityActivated(
    capability: string,
    detail: string,
    condition?: ConditionEvaluation
  ): this {
    return this.addEntry(
      createTraceEntry('capability_activated', detail, { capability, condition })
    );
  }

  capabilitySkipped(
    capability: string,
    detail: string,
    condition?: ConditionEvaluation
  ): this {
    return this.addEntry(
      createTraceEntry('capability_skipped', detail, { capability, condition })
    );
  }

  actionExecuted(
    capability: string,
    action: ActionDetails,
    detail: string
  ): this {
    return this.addEntry(
      createTraceEntry('action_executed', detail, { capability, action })
    );
  }

  actionScheduled(
    capability: string,
    action: ActionDetails,
    detail: string
  ): this {
    return this.addEntry(
      createTraceEntry('action_scheduled', detail, { capability, action })
    );
  }

  stateChanged(fromState: string, toState: string): this {
    return this.addEntry(
      createTraceEntry('state_changed', `State changed: ${fromState} -> ${toState}`, {
        metadata: { fromState, toState },
      })
    );
  }

  build(summary?: string): ExecutionTrace {
    this.trace.durationMs = Date.now() - this.startTime;
    if (summary) {
      this.trace.summary = summary;
    }
    return this.trace;
  }
}
