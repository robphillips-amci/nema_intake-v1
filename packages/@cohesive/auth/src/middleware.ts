import type { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    roles: string[];
  };
}

/**
 * Development authentication middleware
 * Extracts user ID from x-user-id header or defaults to system user
 */
export function devAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const userIdHeader = req.headers['x-user-id'] as string;

  if (userIdHeader) {
    // Custom user specified via header (for testing different users)
    req.user = {
      id: userIdHeader,
      email: 'dev@example.com',
      name: 'Dev User',
      roles: ['admin'],
    };
  } else {
    // Default to system user for automated operations
    req.user = {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'system@cohesive.platform',
      name: 'System',
      roles: ['system'],
    };
  }

  next();
}

/**
 * Require authentication middleware
 * Ensures req.user is set before proceeding
 */
export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}
