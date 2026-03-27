/**
 * Test Context Helpers
 *
 * Provides pre-configured contexts for testing.
 */

import type { TenantContext, UserContext, RequestContext, SystemContext } from './RequestContext.js';
import { createRequestContext, createSystemContext } from './RequestContext.js';

export const TEST_TENANT: TenantContext = {
  id: 'test-tenant-001',
  schema: 'test',
  name: 'Test Tenant',
  settings: {
    timezone: 'America/Chicago',
    dateFormat: 'MM/DD/YYYY',
    traceLevel: 'full',
    traceSamplingRate: 1.0,
  },
};

export const TEST_USER: UserContext = {
  id: 'test-user-001',
  email: 'test@example.com',
  name: 'Test User',
  roles: ['coordinator'],
  jurisdictions: ['jurisdiction-001'],
};

export const TEST_ADMIN: UserContext = {
  id: 'test-admin-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  roles: ['admin'],
  jurisdictions: ['*'],
};

export const TEST_MANAGER: UserContext = {
  id: 'test-manager-001',
  email: 'manager@example.com',
  name: 'Test Manager',
  roles: ['manager', 'coordinator'],
  jurisdictions: ['jurisdiction-001', 'jurisdiction-002'],
};

/**
 * Create a test request context with default or custom user/tenant.
 */
export function createTestContext(
  user: UserContext = TEST_USER,
  tenant: TenantContext = TEST_TENANT
): RequestContext {
  return createRequestContext(tenant, user);
}

/**
 * Create a test system context for background operations.
 */
export function createTestSystemContext(
  tenant: TenantContext = TEST_TENANT
): SystemContext {
  return createSystemContext(tenant);
}

/**
 * Create a tenant with custom settings for testing.
 */
export function createTestTenant(
  overrides: Partial<TenantContext> = {}
): TenantContext {
  return {
    ...TEST_TENANT,
    ...overrides,
    settings: {
      ...TEST_TENANT.settings,
      ...(overrides.settings || {}),
    },
  };
}

/**
 * Create a user with custom properties for testing.
 */
export function createTestUser(
  overrides: Partial<UserContext> = {}
): UserContext {
  return {
    ...TEST_USER,
    ...overrides,
  };
}
