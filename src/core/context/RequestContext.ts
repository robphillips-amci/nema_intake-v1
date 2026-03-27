/**
 * Request Context Types
 *
 * Provides tenant and user context that flows through all operations.
 */

export interface TenantContext {
  id: string;
  schema: string;
  name: string;
  settings: TenantSettings;
}

export interface TenantSettings {
  timezone: string;
  dateFormat: string;
  traceLevel: 'none' | 'errors_only' | 'actions_only' | 'full';
  traceSamplingRate: number;
}

export interface UserContext {
  id: string;
  email: string;
  name: string;
  roles: string[];
  jurisdictions: string[];
}

export interface RequestContext {
  tenant: TenantContext;
  user: UserContext;
  traceId: string;
  requestId: string;
  startTime: Date;
}

/** For system operations (background workers, migrations) */
export interface SystemContext {
  tenant: TenantContext;
  actor: 'system';
  traceId: string;
  requestId: string;
  startTime: Date;
}

export type ExecutionContext = RequestContext | SystemContext;

export function isSystemContext(ctx: ExecutionContext): ctx is SystemContext {
  return 'actor' in ctx && ctx.actor === 'system';
}

export function isRequestContext(ctx: ExecutionContext): ctx is RequestContext {
  return 'user' in ctx;
}

export function createRequestContext(
  tenant: TenantContext,
  user: UserContext
): RequestContext {
  return {
    tenant,
    user,
    traceId: generateTraceId(),
    requestId: generateRequestId(),
    startTime: new Date(),
  };
}

export function createSystemContext(tenant: TenantContext): SystemContext {
  return {
    tenant,
    actor: 'system',
    traceId: generateTraceId(),
    requestId: generateRequestId(),
    startTime: new Date(),
  };
}

function generateTraceId(): string {
  return `trace-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
