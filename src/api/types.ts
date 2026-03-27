/**
 * API Types
 *
 * Common types for the REST API.
 */

import type { Request, Response, NextFunction } from 'express';
import type { RequestContext } from '../core/context/RequestContext.js';

/**
 * Express request with authentication context.
 */
export interface AuthenticatedRequest extends Request {
  ctx: RequestContext;
}

/**
 * API error response structure.
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Standard API response wrapper.
 */
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

/**
 * Pagination parameters.
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Parse pagination parameters from query string.
 */
export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const pageValue = parseInt(String(query.page ?? '1'), 10);
  const pageSizeValue = parseInt(String(query.pageSize ?? '20'), 10);

  return {
    page: Math.max(1, Number.isNaN(pageValue) ? 1 : pageValue),
    pageSize: Math.min(100, Math.max(1, Number.isNaN(pageSizeValue) ? 20 : pageSizeValue)),
    sortBy: query.sortBy ? String(query.sortBy) : undefined,
    sortOrder: query.sortOrder === 'asc' ? 'asc' : 'desc',
  };
}

/**
 * Async route handler wrapper.
 */
export type AsyncRouteHandler = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => Promise<void>;

/**
 * Create an async route handler that catches errors.
 */
export function asyncHandler(
  handler: (req: AuthenticatedRequest, res: Response) => Promise<void>
): AsyncRouteHandler {
  return async (req, res, next) => {
    try {
      await handler(req as AuthenticatedRequest, res);
    } catch (error) {
      next(error);
    }
  };
}
