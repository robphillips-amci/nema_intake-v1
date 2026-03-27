import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
} from '../schema/capability.js';

// SLA capability contract
export const slaCapableContract: CapabilityContract = {
  name: 'sla',
  version: '1.0.0',
  description: 'Tracks time-bound commitments with breach detection',

  requires: {
    fields: [
      { name: 'state', type: 'string', optional: false, description: 'Entity must have state' },
    ],
  },

  provides: {
    fields: [
      { name: 'sla_target', type: 'timestamp', managed: true, description: 'When SLA must be met' },
      { name: 'sla_breached', type: 'boolean', managed: true, description: 'Whether SLA has been breached' },
      { name: 'sla_breached_at', type: 'timestamp', managed: true, description: 'When breach occurred' },
      { name: 'sla_paused', type: 'boolean', managed: true, description: 'Whether SLA timer is paused' },
      { name: 'sla_paused_at', type: 'timestamp', managed: true, description: 'When timer was paused' },
      { name: 'sla_paused_duration_ms', type: 'integer', managed: true, description: 'Total time paused in ms' },
      { name: 'sla_target_minutes', type: 'integer', managed: true, description: 'Original target in minutes' },
    ],
    behaviors: ['calculate_target', 'check_breach', 'pause_resume'],
    actions: ['pause_sla', 'resume_sla', 'check_sla', 'extend_sla'],
  },

  interactions: [
    {
      capability: 'approval',
      type: 'conflicts',
      description: 'Should SLA pause while awaiting approval?',
    },
    {
      capability: 'audit',
      type: 'enhances',
      description: 'SLA events are tracked in audit trail',
    },
  ],
};

// SLA configuration
export interface SlaConfig {
  target_minutes: number | Record<string, number>;  // fixed or by field value
  target_field?: string;                            // field to determine target (e.g., 'urgency')
  pause_on_states?: string[];                       // states where SLA pauses
  complete_on_states?: string[];                    // states where SLA is considered met
  breach_actions?: string[];                        // what to do on breach
}

// Calculate target minutes based on config
function calculateTargetMinutes(config: SlaConfig, record: Record<string, unknown>): number {
  if (typeof config.target_minutes === 'number') {
    return config.target_minutes;
  }

  if (config.target_field) {
    const fieldValue = record[config.target_field] as string | undefined;
    if (fieldValue && config.target_minutes[fieldValue] !== undefined) {
      return config.target_minutes[fieldValue];
    }
    // Try default
    if (config.target_minutes['default'] !== undefined) {
      return config.target_minutes['default'];
    }
  }

  return 60; // fallback: 1 hour
}

// Create the SLA capability handler
export function createSlaHandler(): CapabilityHandler {
  return {
    contract: slaCapableContract,

    onRecordCreate(context: ExecutionContext): CapabilityExecutionResult {
      const config = (context.config || {}) as Partial<SlaConfig>;
      const modifications: Record<string, unknown> = {};

      // Calculate target
      const targetMinutes = calculateTargetMinutes(
        config as SlaConfig,
        context.record
      );

      const now = new Date();
      const target = new Date(now.getTime() + targetMinutes * 60 * 1000);

      modifications.sla_target = target;
      modifications.sla_target_minutes = targetMinutes;
      modifications.sla_breached = false;
      modifications.sla_breached_at = null;
      modifications.sla_paused = false;
      modifications.sla_paused_at = null;
      modifications.sla_paused_duration_ms = 0;

      // Check if initial state should pause SLA
      const initialState = context.record.state as string | undefined;
      if (initialState && config.pause_on_states?.includes(initialState)) {
        modifications.sla_paused = true;
        modifications.sla_paused_at = now;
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
      const config = (context.config || {}) as Partial<SlaConfig>;
      const modifications: Record<string, unknown> = {};

      // Check if a field affecting SLA target changed
      if (config.target_field) {
        const targetFieldChange = changes.find(c => c.field === config.target_field);

        if (targetFieldChange && typeof config.target_minutes === 'object') {
          const newTargetMinutes = calculateTargetMinutes(
            config as SlaConfig,
            context.record
          );

          const oldTargetMinutes = context.record.sla_target_minutes as number | undefined;

          if (oldTargetMinutes !== newTargetMinutes) {
            // Recalculate target based on creation time
            const createdAt = context.record.created_at as Date | undefined;
            if (createdAt) {
              const pausedDuration = (context.record.sla_paused_duration_ms as number) || 0;
              const newTarget = new Date(
                createdAt.getTime() + newTargetMinutes * 60 * 1000 + pausedDuration
              );

              modifications.sla_target = newTarget;
              modifications.sla_target_minutes = newTargetMinutes;
            }
          }
        }
      }

      return {
        success: true,
        modifications: Object.keys(modifications).length > 0 ? modifications : undefined,
      };
    },

    onStateChange(
      context: ExecutionContext,
      fromState: string,
      toState: string
    ): CapabilityExecutionResult {
      const config = (context.config || {}) as Partial<SlaConfig>;
      const modifications: Record<string, unknown> = {};
      const now = new Date();

      const isPaused = context.record.sla_paused as boolean;
      const pauseStates = config.pause_on_states || [];
      const completeStates = config.complete_on_states || [];

      // Check if SLA is completed
      if (completeStates.includes(toState)) {
        // SLA completed successfully (if not already breached)
        if (!context.record.sla_breached) {
          modifications.sla_paused = true; // Stop the timer
          modifications.sla_paused_at = now;
        }
        return {
          success: true,
          modifications: Object.keys(modifications).length > 0 ? modifications : undefined,
        };
      }

      // Check if entering a pause state
      if (pauseStates.includes(toState) && !isPaused) {
        modifications.sla_paused = true;
        modifications.sla_paused_at = now;

        return {
          success: true,
          modifications,
        };
      }

      // Check if leaving a pause state
      if (!pauseStates.includes(toState) && isPaused) {
        const pausedAt = context.record.sla_paused_at as Date | undefined;

        if (pausedAt) {
          const pausedDuration = now.getTime() - new Date(pausedAt).getTime();
          const totalPaused = ((context.record.sla_paused_duration_ms as number) || 0) + pausedDuration;

          // Extend the target by the paused duration
          const currentTarget = context.record.sla_target as Date | undefined;
          if (currentTarget) {
            const newTarget = new Date(new Date(currentTarget).getTime() + pausedDuration);
            modifications.sla_target = newTarget;
          }

          modifications.sla_paused = false;
          modifications.sla_paused_at = null;
          modifications.sla_paused_duration_ms = totalPaused;
        }

        return {
          success: true,
          modifications,
        };
      }

      return { success: true };
    },

    async executeAction(
      context: ExecutionContext,
      action: string,
      parameters: Record<string, unknown>
    ): Promise<CapabilityExecutionResult> {
      const now = new Date();

      switch (action) {
        case 'pause_sla': {
          if (context.record.sla_paused) {
            return {
              success: false,
              errors: ['SLA is already paused'],
            };
          }

          if (context.record.sla_breached) {
            return {
              success: false,
              errors: ['Cannot pause - SLA is already breached'],
            };
          }

          return {
            success: true,
            modifications: {
              sla_paused: true,
              sla_paused_at: now,
            },
          };
        }

        case 'resume_sla': {
          if (!context.record.sla_paused) {
            return {
              success: false,
              errors: ['SLA is not paused'],
            };
          }

          const pausedAt = context.record.sla_paused_at as Date | undefined;
          const modifications: Record<string, unknown> = {
            sla_paused: false,
            sla_paused_at: null,
          };

          if (pausedAt) {
            const pausedDuration = now.getTime() - new Date(pausedAt).getTime();
            const totalPaused = ((context.record.sla_paused_duration_ms as number) || 0) + pausedDuration;
            modifications.sla_paused_duration_ms = totalPaused;

            // Extend target
            const currentTarget = context.record.sla_target as Date | undefined;
            if (currentTarget) {
              modifications.sla_target = new Date(new Date(currentTarget).getTime() + pausedDuration);
            }
          }

          return {
            success: true,
            modifications,
          };
        }

        case 'check_sla': {
          if (context.record.sla_breached) {
            return {
              success: true,
              modifications: {
                _actionResult: {
                  action: 'check_sla',
                  status: 'breached',
                  breached_at: context.record.sla_breached_at,
                },
              },
            };
          }

          if (context.record.sla_paused) {
            return {
              success: true,
              modifications: {
                _actionResult: {
                  action: 'check_sla',
                  status: 'paused',
                  paused_at: context.record.sla_paused_at,
                },
              },
            };
          }

          const target = context.record.sla_target as Date | undefined;
          if (target && now > new Date(target)) {
            // Breach detected
            return {
              success: true,
              modifications: {
                sla_breached: true,
                sla_breached_at: now,
                _actionResult: {
                  action: 'check_sla',
                  status: 'just_breached',
                  target,
                  breached_at: now,
                },
              },
            };
          }

          // Calculate remaining time
          const remainingMs = target ? new Date(target).getTime() - now.getTime() : 0;
          const remainingMinutes = Math.floor(remainingMs / 60000);

          return {
            success: true,
            modifications: {
              _actionResult: {
                action: 'check_sla',
                status: 'on_track',
                target,
                remaining_minutes: remainingMinutes,
              },
            },
          };
        }

        case 'extend_sla': {
          const minutes = parameters.minutes as number | undefined;

          if (!minutes || minutes <= 0) {
            return {
              success: false,
              errors: ['minutes parameter must be a positive number'],
            };
          }

          const currentTarget = context.record.sla_target as Date | undefined;
          if (!currentTarget) {
            return {
              success: false,
              errors: ['No SLA target set'],
            };
          }

          const newTarget = new Date(new Date(currentTarget).getTime() + minutes * 60 * 1000);

          return {
            success: true,
            modifications: {
              sla_target: newTarget,
              // If breached, un-breach if new target is in future
              ...(context.record.sla_breached && newTarget > now
                ? { sla_breached: false, sla_breached_at: null }
                : {}),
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

// Check if SLA is paused (used by conflict resolution)
export function isSlaPaused(record: Record<string, unknown>): boolean {
  return record.sla_paused === true;
}

// Check if SLA is breached
export function isSlaBreached(record: Record<string, unknown>): boolean {
  return record.sla_breached === true;
}

// Get remaining SLA time in minutes (negative if breached)
export function getSlaRemainingMinutes(record: Record<string, unknown>): number | null {
  const target = record.sla_target as Date | string | undefined;
  if (!target) return null;

  if (record.sla_paused) {
    const pausedAt = record.sla_paused_at as Date | string | undefined;
    if (pausedAt) {
      // Calculate from paused time, not now
      const targetDate = new Date(target);
      const pausedDate = new Date(pausedAt);
      return Math.floor((targetDate.getTime() - pausedDate.getTime()) / 60000);
    }
  }

  const targetDate = new Date(target);
  const now = new Date();
  return Math.floor((targetDate.getTime() - now.getTime()) / 60000);
}

// Singleton handler instance
let handlerInstance: CapabilityHandler | null = null;

export function getSlaHandler(): CapabilityHandler {
  if (!handlerInstance) {
    handlerInstance = createSlaHandler();
  }
  return handlerInstance;
}
