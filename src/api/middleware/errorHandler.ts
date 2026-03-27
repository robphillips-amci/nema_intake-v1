/**
 * Error Handler Middleware
 *
 * Centralized error handling for the API.
 */

import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '../types.js';
import {
  ConcurrencyError,
  RecordNotFoundError,
  ValidationError,
  StateTransitionError,
  AuthorizationError,
  SchemaValidationError,
} from '../../core/errors/ConcurrencyError.js';

/**
 * HTTP-specific validation error.
 */
export class HttpValidationError extends Error {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Forbidden access error.
 */
export class ForbiddenError extends Error {
  constructor(message: string = 'Access denied') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/**
 * Authentication required error.
 */
export class UnauthorizedError extends Error {
  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * Express error handling middleware.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('API Error:', err);

  const response: ApiResponse<never> = {
    error: {
      code: 'INTERNAL_ERROR',
      message:
        process.env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : err.message,
    },
  };

  let status = 500;

  if (err instanceof SchemaValidationError) {
    // Schema validation errors get detailed field-level feedback
    status = 400;
    response.error = err.toApiError();
  } else if (
    err instanceof HttpValidationError ||
    err instanceof ValidationError
  ) {
    status = 400;
    response.error = {
      code: 'VALIDATION_ERROR',
      message: err.message,
      details:
        err instanceof HttpValidationError
          ? { field: err.field, ...err.details }
          : { field: (err as ValidationError).field },
    };
  } else if (err instanceof RecordNotFoundError) {
    status = 404;
    response.error = {
      code: 'NOT_FOUND',
      message: err.message,
      details: { recordId: err.recordId, entity: err.entity },
    };
  } else if (err instanceof ConcurrencyError) {
    status = 409;
    response.error = {
      code: 'CONFLICT',
      message: err.message,
      details: {
        recordId: err.recordId,
        expectedVersion: err.expectedVersion,
        actualVersion: err.actualVersion,
      },
    };
  } else if (err instanceof StateTransitionError) {
    status = 400;
    response.error = {
      code: 'INVALID_TRANSITION',
      message: err.message,
      details: { fromState: err.fromState, toState: err.toState },
    };
  } else if (
    err instanceof ForbiddenError ||
    err instanceof AuthorizationError
  ) {
    status = 403;
    response.error = {
      code: 'FORBIDDEN',
      message: err.message,
    };
  } else if (err instanceof UnauthorizedError) {
    status = 401;
    response.error = {
      code: 'UNAUTHORIZED',
      message: err.message,
    };
  }

  res.status(status).json(response);
}

/**
 * 404 Not Found handler.
 */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
}
