export { createApp, startServer, createApiError, isDatabaseEnabled, setDatabaseEnabled } from './server.js';
export type { ApiError } from './server.js';

// Middleware exports
export {
  authMiddleware,
  withContext,
  requireRoles,
} from './middleware/auth.js';
export type { TenantLoader, UserLoader, AuthConfig } from './middleware/auth.js';

export {
  errorHandler,
  notFoundHandler,
  HttpValidationError,
  ForbiddenError,
  UnauthorizedError,
} from './middleware/errorHandler.js';

// Type exports
export {
  parsePagination,
  asyncHandler,
} from './types.js';
export type {
  AuthenticatedRequest,
  ApiError as ApiErrorType,
  ApiResponse,
  PaginationParams,
  AsyncRouteHandler,
} from './types.js';
