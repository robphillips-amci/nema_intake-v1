import type {
  CapabilityContract,
  CapabilityHandler,
  ExecutionContext,
  FieldChange,
  CapabilityExecutionResult,
} from '../schema/capability.js';
import type { TraceEntry } from '../schema/trace.js';
import { createTraceEntry } from '../schema/trace.js';

// Registry of all available capabilities
const capabilities = new Map<string, CapabilityHandler>();

// Register a capability
export function registerCapability(handler: CapabilityHandler): void {
  const name = handler.contract.name;
  if (capabilities.has(name)) {
    throw new Error(`Capability '${name}' is already registered`);
  }
  capabilities.set(name, handler);
}

// Get a capability by name
export function getCapability(name: string): CapabilityHandler | undefined {
  return capabilities.get(name);
}

// Check if a capability is registered
export function hasCapability(name: string): boolean {
  return capabilities.has(name);
}

// Get all registered capabilities
export function listCapabilities(): CapabilityContract[] {
  return Array.from(capabilities.values()).map((h) => h.contract);
}

// Get capability contract by name
export function getCapabilityContract(name: string): CapabilityContract | undefined {
  return capabilities.get(name)?.contract;
}

// Clear all registered capabilities (for testing)
export function clearCapabilities(): void {
  capabilities.clear();
}

// Execute capability lifecycle hook
export interface CapabilityExecutionOptions {
  capabilityName: string;
  context: ExecutionContext;
  hook: 'create' | 'update' | 'delete' | 'stateChange';
  changes?: FieldChange[];
  fromState?: string;
  toState?: string;
}

export interface CapabilityExecutionOutput {
  result: CapabilityExecutionResult;
  traceEntries: TraceEntry[];
}

export function executeCapabilityHook(
  options: CapabilityExecutionOptions
): CapabilityExecutionOutput {
  const handler = capabilities.get(options.capabilityName);

  if (!handler) {
    return {
      result: { success: false, errors: [`Capability '${options.capabilityName}' not found`] },
      traceEntries: [
        createTraceEntry(
          'action_failed',
          `Capability '${options.capabilityName}' not found in registry`,
          { capability: options.capabilityName }
        ),
      ],
    };
  }

  const traceEntries: TraceEntry[] = [];

  try {
    let result: CapabilityExecutionResult;

    switch (options.hook) {
      case 'create':
        if (!handler.onRecordCreate) {
          return {
            result: { success: true },
            traceEntries: [],
          };
        }
        result = handler.onRecordCreate(options.context);
        break;

      case 'update':
        if (!handler.onRecordUpdate) {
          return {
            result: { success: true },
            traceEntries: [],
          };
        }
        result = handler.onRecordUpdate(options.context, options.changes || []);
        break;

      case 'delete':
        if (!handler.onRecordDelete) {
          return {
            result: { success: true },
            traceEntries: [],
          };
        }
        result = handler.onRecordDelete(options.context);
        break;

      case 'stateChange':
        if (!handler.onStateChange) {
          return {
            result: { success: true },
            traceEntries: [],
          };
        }
        result = handler.onStateChange(
          options.context,
          options.fromState || '',
          options.toState || ''
        );
        break;

      default:
        return {
          result: { success: false, errors: [`Unknown hook: ${options.hook}`] },
          traceEntries: [],
        };
    }

    // Create trace entry for successful execution
    if (result.success) {
      traceEntries.push(
        createTraceEntry(
          'action_executed',
          `Capability '${options.capabilityName}' executed ${options.hook} hook`,
          {
            capability: options.capabilityName,
            action: {
              type: `${options.hook}_hook`,
              parameters: { changes: options.changes?.map((c) => c.field) },
              result: 'success',
            },
          }
        )
      );
    } else {
      traceEntries.push(
        createTraceEntry(
          'action_failed',
          `Capability '${options.capabilityName}' ${options.hook} hook failed: ${result.errors?.join(', ')}`,
          {
            capability: options.capabilityName,
            action: {
              type: `${options.hook}_hook`,
              parameters: {},
              result: 'failure',
              error: result.errors?.join(', '),
            },
          }
        )
      );
    }

    return { result, traceEntries };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    traceEntries.push(
      createTraceEntry(
        'action_failed',
        `Capability '${options.capabilityName}' threw error: ${errorMessage}`,
        {
          capability: options.capabilityName,
          action: {
            type: `${options.hook}_hook`,
            parameters: {},
            result: 'failure',
            error: errorMessage,
          },
        }
      )
    );

    return {
      result: { success: false, errors: [errorMessage] },
      traceEntries,
    };
  }
}
