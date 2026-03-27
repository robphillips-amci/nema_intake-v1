/**
 * Authentication Middleware
 *
 * Stub authentication middleware for development/testing.
 * In production, replace with JWT validation or your auth provider.
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { AuthenticatedRequest } from '../types.js';
import { UnauthorizedError } from './errorHandler.js';
import {
  createRequestContext,
  TenantContext,
  UserContext,
} from '../../core/context/RequestContext.js';
import { runWithContext } from '../../core/context/ContextStorage.js';
import { TEST_TENANT, TEST_USER } from '../../core/context/TestContext.js';

/**
 * Tenant loader function type.
 */
export type TenantLoader = (tenantId: string) => Promise<TenantContext>;

/**
 * User loader function type.
 */
export type UserLoader = (userId: string, tenantId: string) => Promise<UserContext>;

/**
 * Configuration for auth middleware.
 */
export interface AuthConfig {
  /** Function to load tenant by ID */
  tenantLoader?: TenantLoader;
  /** Function to load user by ID */
  userLoader?: UserLoader;
  /** Skip authentication (for development) */
  skipAuth?: boolean;
}

/**
 * Default tenant loader for development/testing.
 * Uses header values to construct a stub tenant.
 */
const defaultTenantLoader: TenantLoader = async (tenantId: string) => {
  return {
    id: tenantId,
    schema: `tenant_${tenantId}`,
    name: 'Test Tenant',
    settings: {
      timezone: 'America/Chicago',
      dateFormat: 'MM/DD/YYYY',
      traceLevel: 'full' as const,
      traceSamplingRate: 1.0,
    },
  };
};

/**
 * Extract authentication info from request headers.
 * For development, accepts x-tenant-id and x-user-id headers.
 */
async function extractAuthFromHeaders(
  req: AuthenticatedRequest,
  config: AuthConfig
): Promise<{ tenant: TenantContext; user: UserContext }> {
  const tenantId = req.headers['x-tenant-id'] as string;
  const userId = req.headers['x-user-id'] as string;

  if (!tenantId || !userId) {
    throw new UnauthorizedError(
      'Missing authentication headers (x-tenant-id, x-user-id)'
    );
  }

  const tenantLoader = config.tenantLoader || defaultTenantLoader;
  const tenant = await tenantLoader(tenantId);

  const user: UserContext = {
    id: userId,
    email:
      (req.headers['x-user-email'] as string) || `${userId}@example.com`,
    name: (req.headers['x-user-name'] as string) || 'Test User',
    roles: ((req.headers['x-user-roles'] as string) || 'user').split(','),
    jurisdictions: (
      (req.headers['x-user-jurisdictions'] as string) || '*'
    ).split(','),
  };

  return { tenant, user };
}

/**
 * Create authentication middleware.
 *
 * @param config - Configuration options
 * @returns Express middleware function
 *
 * @example
 * // Basic usage with default config
 * app.use('/api', authMiddleware());
 *
 * @example
 * // With custom tenant loader
 * app.use('/api', authMiddleware({
 *   tenantLoader: async (id) => loadTenantFromDb(id)
 * }));
 *
 * @example
 * // Skip auth for development
 * app.use('/api', authMiddleware({ skipAuth: true }));
 */
export function authMiddleware(config: AuthConfig = {}): RequestHandler {
  return (async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const authReq = req as AuthenticatedRequest;
      if (config.skipAuth) {
        // Use test context for development
        authReq.ctx = createRequestContext(TEST_TENANT, TEST_USER);
        return next();
      }

      const { tenant, user } = await extractAuthFromHeaders(authReq, config);
      authReq.ctx = createRequestContext(tenant, user);
      next();
    } catch (error) {
      next(error);
    }
  }) as RequestHandler;
}

/**
 * Wrapper to run route handler within request context.
 *
 * @param handler - Async route handler function
 * @returns Express middleware that runs handler within context
 *
 * @example
 * router.get('/items', withContext(async (req, res) => {
 *   const userId = getUserId(); // Works because we're in context
 *   res.json({ userId });
 * }));
 */
export function withContext(
  handler: (req: AuthenticatedRequest, res: Response) => Promise<void>
): RequestHandler {
  return (async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const authReq = req as AuthenticatedRequest;
      await runWithContext(authReq.ctx, () => handler(authReq, res));
    } catch (error) {
      next(error);
    }
  }) as RequestHandler;
}

/**
 * Middleware to require specific roles.
 *
 * @param requiredRoles - Array of roles, user must have at least one
 * @returns Express middleware function
 */
export function requireRoles(...requiredRoles: string[]): RequestHandler {
  return ((req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.ctx || !('user' in authReq.ctx)) {
      return next(new UnauthorizedError('No user context'));
    }

    const userRoles = authReq.ctx.user.roles;
    const hasRole = requiredRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      return next(
        new UnauthorizedError(
          `Required role: ${requiredRoles.join(' or ')}`
        )
      );
    }

    next();
  }) as RequestHandler;
}
