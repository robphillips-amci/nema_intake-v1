/**
 * Error types for record operations.
 */

/**
 * Thrown when an optimistic locking conflict is detected.
 * This happens when trying to update a record that was modified by another process.
 */
export class ConcurrencyError extends Error {
  readonly code = 'CONCURRENCY_ERROR';

  constructor(
    public readonly recordId: string,
    public readonly expectedVersion: number,
    public readonly actualVersion: number
  ) {
    super(
      `Record ${recordId} was modified by another process. ` +
        `Expected version ${expectedVersion}, found ${actualVersion}. ` +
        `Please refresh and retry.`
    );
    this.name = 'ConcurrencyError';
  }
}

/**
 * Thrown when a record cannot be found.
 */
export class RecordNotFoundError extends Error {
  readonly code = 'NOT_FOUND';

  constructor(
    public readonly recordId: string,
    public readonly entity: string
  ) {
    super(`Record ${recordId} not found in ${entity}`);
    this.name = 'RecordNotFoundError';
  }
}

/**
 * Thrown when a validation constraint is violated.
 */
export class ValidationError extends Error {
  readonly code = 'VALIDATION_ERROR';

  constructor(
    public readonly field: string,
    public readonly constraint: string,
    message?: string
  ) {
    super(message || `Validation failed for ${field}: ${constraint}`);
    this.name = 'ValidationError';
  }
}

/**
 * Thrown when a state transition is not allowed.
 */
export class StateTransitionError extends Error {
  readonly code = 'INVALID_TRANSITION';

  constructor(
    public readonly fromState: string,
    public readonly toState: string,
    public readonly reason?: string
  ) {
    super(
      `Cannot transition from '${fromState}' to '${toState}'` +
        (reason ? `: ${reason}` : '')
    );
    this.name = 'StateTransitionError';
  }
}

/**
 * Thrown when authorization fails.
 */
export class AuthorizationError extends Error {
  readonly code = 'UNAUTHORIZED';

  constructor(
    public readonly action: string,
    public readonly resource: string,
    public readonly reason?: string
  ) {
    super(
      `Not authorized to ${action} on ${resource}` +
        (reason ? `: ${reason}` : '')
    );
    this.name = 'AuthorizationError';
  }
}

/**
 * Schema validation error details.
 */
export interface SchemaValidationErrorDetail {
  field: string;
  code: string;
  message: string;
  expected?: string | string[];
  received?: unknown;
}

/**
 * Thrown when data fails schema validation against a manifest.
 * This is the core structural governance enforcement.
 */
export class SchemaValidationError extends Error {
  readonly code = 'SCHEMA_VALIDATION_ERROR';

  constructor(public readonly errors: SchemaValidationErrorDetail[]) {
    const summary = errors.map((e) => `${e.field}: ${e.message}`).join('; ');
    super(`Schema validation failed: ${summary}`);
    this.name = 'SchemaValidationError';
  }

  /**
   * Convert to API error format.
   */
  toApiError(): {
    code: string;
    message: string;
    details: { errors: SchemaValidationErrorDetail[] };
  } {
    return {
      code: this.code,
      message: 'Schema validation failed',
      details: {
        errors: this.errors.map((e) => ({
          field: e.field,
          code: e.code,
          message: e.message,
          expected: e.expected,
          received: e.received,
        })),
      },
    };
  }
}
