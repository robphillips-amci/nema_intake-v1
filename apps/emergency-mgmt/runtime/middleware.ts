// ✅ GENERATED ONCE - You own this file
import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type to include context
declare global {
  namespace Express {
    interface Request {
      context: {
        requestId: string;
        userId: string;
        tenantId: string;
      };
    }
  }
}

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction) {
  req.context = {
    requestId: uuidv4(),
    userId: req.headers['x-user-id'] as string || 'anonymous',
    tenantId: req.headers['x-tenant-id'] as string || 'default',
  };
  next();
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error('API Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'NotFoundError') {
    return res.status(404).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
}
