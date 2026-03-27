import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Response, NextFunction } from 'express';
import {
  authMiddleware,
  withContext,
  requireRoles,
} from '../../src/api/middleware/auth.js';
import {
  errorHandler,
  HttpValidationError,
  UnauthorizedError,
  ForbiddenError,
} from '../../src/api/middleware/errorHandler.js';
import {
  ConcurrencyError,
  RecordNotFoundError,
  SchemaValidationError,
} from '../../src/core/errors/ConcurrencyError.js';
import { parsePagination } from '../../src/api/types.js';
import { getContext, getUserId } from '../../src/core/context/ContextStorage.js';
import type { AuthenticatedRequest } from '../../src/api/types.js';

describe('authMiddleware', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      headers: {
        'x-tenant-id': 'tenant-123',
        'x-user-id': 'user-456',
        'x-user-email': 'test@example.com',
        'x-user-name': 'Test User',
        'x-user-roles': 'admin,coordinator',
        'x-user-jurisdictions': 'j1,j2',
      },
    };
    mockRes = {};
    mockNext = vi.fn();
  });

  it('creates request context from headers', async () => {
    const middleware = authMiddleware();

    await middleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalledWith();
    expect(mockReq.ctx).toBeDefined();
    expect(mockReq.ctx!.tenant.id).toBe('tenant-123');
    expect(mockReq.ctx!.user.id).toBe('user-456');
    expect(mockReq.ctx!.user.roles).toEqual(['admin', 'coordinator']);
  });

  it('throws UnauthorizedError when tenant header is missing', async () => {
    mockReq.headers = { 'x-user-id': 'user-456' };
    const middleware = authMiddleware();

    await middleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('throws UnauthorizedError when user header is missing', async () => {
    mockReq.headers = { 'x-tenant-id': 'tenant-123' };
    const middleware = authMiddleware();

    await middleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('skips auth when skipAuth is true', async () => {
    mockReq.headers = {};
    const middleware = authMiddleware({ skipAuth: true });

    await middleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalledWith();
    expect(mockReq.ctx).toBeDefined();
  });

  it('uses custom tenant loader', async () => {
    const customTenant = {
      id: 'custom-tenant',
      schema: 'custom',
      name: 'Custom Tenant',
      settings: {
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        traceLevel: 'full' as const,
        traceSamplingRate: 1.0,
      },
    };

    const middleware = authMiddleware({
      tenantLoader: vi.fn().mockResolvedValue(customTenant),
    });

    await middleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext
    );

    expect(mockReq.ctx!.tenant.name).toBe('Custom Tenant');
  });
});

describe('withContext', () => {
  it('runs handler within request context', async () => {
    const mockReq = {
      ctx: {
        tenant: { id: 'tenant-1', schema: 'test', name: 'Test', settings: {} },
        user: {
          id: 'user-1',
          email: 'test@test.com',
          name: 'Test',
          roles: [],
          jurisdictions: [],
        },
        traceId: 'trace-1',
        requestId: 'req-1',
        startTime: new Date(),
      },
    } as AuthenticatedRequest;

    const mockRes = {
      json: vi.fn(),
    } as unknown as Response;

    const mockNext = vi.fn();
    let capturedUserId: string | undefined;

    const handler = withContext(async (req, res) => {
      capturedUserId = getUserId();
      res.json({ success: true });
    });

    await handler(mockReq, mockRes, mockNext);

    expect(capturedUserId).toBe('user-1');
    expect(mockRes.json).toHaveBeenCalledWith({ success: true });
  });

  it('passes errors to next', async () => {
    const mockReq = {
      ctx: {
        tenant: { id: 'tenant-1', schema: 'test', name: 'Test', settings: {} },
        user: {
          id: 'user-1',
          email: 'test@test.com',
          name: 'Test',
          roles: [],
          jurisdictions: [],
        },
        traceId: 'trace-1',
        requestId: 'req-1',
        startTime: new Date(),
      },
    } as AuthenticatedRequest;

    const mockRes = {} as Response;
    const mockNext = vi.fn();
    const testError = new Error('Test error');

    const handler = withContext(async () => {
      throw testError;
    });

    await handler(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalledWith(testError);
  });
});

describe('requireRoles', () => {
  it('allows access when user has required role', () => {
    const mockReq = {
      ctx: {
        user: { roles: ['admin', 'viewer'] },
      },
    } as AuthenticatedRequest;

    const mockRes = {} as Response;
    const mockNext = vi.fn();

    requireRoles('admin')(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('allows access when user has any of the required roles', () => {
    const mockReq = {
      ctx: {
        user: { roles: ['viewer'] },
      },
    } as AuthenticatedRequest;

    const mockRes = {} as Response;
    const mockNext = vi.fn();

    requireRoles('admin', 'viewer')(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('denies access when user lacks required role', () => {
    const mockReq = {
      ctx: {
        user: { roles: ['viewer'] },
      },
    } as AuthenticatedRequest;

    const mockRes = {} as Response;
    const mockNext = vi.fn();

    requireRoles('admin')(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });
});

describe('errorHandler', () => {
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    mockNext = vi.fn();
  });

  it('handles HttpValidationError with 400', () => {
    const error = new HttpValidationError('Invalid input', 'email');

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details: { field: 'email' },
      },
    });
  });

  it('handles RecordNotFoundError with 404', () => {
    const error = new RecordNotFoundError('rec-123', 'ResourceRequest');

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'NOT_FOUND',
        message: expect.stringContaining('rec-123'),
        details: { recordId: 'rec-123', entity: 'ResourceRequest' },
      },
    });
  });

  it('handles ConcurrencyError with 409', () => {
    const error = new ConcurrencyError('rec-123', 1, 3);

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(409);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'CONFLICT',
        message: expect.stringContaining('modified'),
        details: {
          recordId: 'rec-123',
          expectedVersion: 1,
          actualVersion: 3,
        },
      },
    });
  });

  it('handles SchemaValidationError with 400 and detailed errors', () => {
    const error = new SchemaValidationError([
      {
        field: 'urgency',
        code: 'INVALID_ENUM',
        message: "Invalid value 'tweed' for field 'urgency'. Must be one of: routine, urgent, immediate",
        expected: ['routine', 'urgent', 'immediate'],
        received: 'tweed',
      },
      {
        field: 'title',
        code: 'REQUIRED',
        message: "Field 'title' is required",
      },
    ]);

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'SCHEMA_VALIDATION_ERROR',
        message: 'Schema validation failed',
        details: {
          errors: [
            {
              field: 'urgency',
              code: 'INVALID_ENUM',
              message: "Invalid value 'tweed' for field 'urgency'. Must be one of: routine, urgent, immediate",
              expected: ['routine', 'urgent', 'immediate'],
              received: 'tweed',
            },
            {
              field: 'title',
              code: 'REQUIRED',
              message: "Field 'title' is required",
              expected: undefined,
              received: undefined,
            },
          ],
        },
      },
    });
  });

  it('handles ForbiddenError with 403', () => {
    const error = new ForbiddenError('Access denied');

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'FORBIDDEN',
        message: 'Access denied',
      },
    });
  });

  it('handles UnauthorizedError with 401', () => {
    const error = new UnauthorizedError('Not authenticated');

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
      },
    });
  });

  it('handles generic errors with 500', () => {
    const error = new Error('Something went wrong');

    errorHandler(error, {} as any, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
  });
});

describe('parsePagination', () => {
  it('parses valid pagination params', () => {
    const result = parsePagination({
      page: '2',
      pageSize: '50',
      sortBy: 'created_at',
      sortOrder: 'asc',
    });

    expect(result).toEqual({
      page: 2,
      pageSize: 50,
      sortBy: 'created_at',
      sortOrder: 'asc',
    });
  });

  it('uses defaults for missing params', () => {
    const result = parsePagination({});

    expect(result).toEqual({
      page: 1,
      pageSize: 20,
      sortBy: undefined,
      sortOrder: 'desc',
    });
  });

  it('enforces minimum page of 1', () => {
    const result = parsePagination({ page: '0' });
    expect(result.page).toBe(1);

    const result2 = parsePagination({ page: '-5' });
    expect(result2.page).toBe(1);
  });

  it('enforces pageSize limits', () => {
    const result = parsePagination({ pageSize: '200' });
    expect(result.pageSize).toBe(100); // max

    const result2 = parsePagination({ pageSize: '0' });
    expect(result2.pageSize).toBe(1); // min
  });

  it('defaults sortOrder to desc for invalid values', () => {
    const result = parsePagination({ sortOrder: 'invalid' });
    expect(result.sortOrder).toBe('desc');
  });
});
