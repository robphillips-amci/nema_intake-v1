/**
 * Context Storage
 *
 * Uses AsyncLocalStorage to thread context through async operations.
 */

import { AsyncLocalStorage } from 'async_hooks';
import type { ExecutionContext, RequestContext, SystemContext } from './RequestContext.js';

const contextStorage = new AsyncLocalStorage<ExecutionContext>();

/**
 * Run a function with an execution context.
 * Context is available via getContext() within the function and any async callees.
 */
export function runWithContext<T>(
  ctx: ExecutionContext,
  fn: () => T | Promise<T>
): T | Promise<T> {
  return contextStorage.run(ctx, fn);
}

/**
 * Get the current execution context.
 * Throws if called outside of runWithContext().
 */
export function getContext(): ExecutionContext {
  const ctx = contextStorage.getStore();
  if (!ctx) {
    throw new Error(
      'No execution context available. Wrap operation in runWithContext()'
    );
  }
  return ctx;
}

/**
 * Get the current execution context, or null if not available.
 */
export function getContextOrNull(): ExecutionContext | null {
  return contextStorage.getStore() || null;
}

/**
 * Get the current tenant's database schema name.
 */
export function getTenantSchema(): string {
  return getContext().tenant.schema;
}

/**
 * Get the current tenant ID.
 */
export function getTenantId(): string {
  return getContext().tenant.id;
}

/**
 * Get the current user ID, or 'system' for system contexts.
 */
export function getUserId(): string {
  const ctx = getContext();
  if ('user' in ctx) {
    return ctx.user.id;
  }
  return 'system';
}

/**
 * Get the current user roles, or empty array for system contexts.
 */
export function getUserRoles(): string[] {
  const ctx = getContext();
  if ('user' in ctx) {
    return ctx.user.roles;
  }
  return [];
}

/**
 * Get the current trace ID.
 */
export function getTraceId(): string {
  return getContext().traceId;
}

/**
 * Get the current request ID.
 */
export function getRequestId(): string {
  return getContext().requestId;
}
