import { describe, it, expect } from 'vitest';
import {
  runWithContext,
  getContext,
  getContextOrNull,
  getTenantSchema,
  getTenantId,
  getUserId,
  getUserRoles,
  getTraceId,
  getRequestId,
} from '../../../src/core/context/ContextStorage.js';
import {
  createRequestContext,
  createSystemContext,
  isSystemContext,
  isRequestContext,
} from '../../../src/core/context/RequestContext.js';
import {
  createTestContext,
  createTestSystemContext,
  createTestTenant,
  createTestUser,
  TEST_TENANT,
  TEST_USER,
  TEST_ADMIN,
} from '../../../src/core/context/TestContext.js';

describe('RequestContext', () => {
  describe('context creation', () => {
    it('creates request context with trace and request IDs', () => {
      const ctx = createRequestContext(TEST_TENANT, TEST_USER);

      expect(ctx.tenant).toBe(TEST_TENANT);
      expect(ctx.user).toBe(TEST_USER);
      expect(ctx.traceId).toMatch(/^trace-\d+-[a-z0-9]+$/);
      expect(ctx.requestId).toMatch(/^req-\d+-[a-z0-9]+$/);
      expect(ctx.startTime).toBeInstanceOf(Date);
    });

    it('creates system context without user', () => {
      const ctx = createSystemContext(TEST_TENANT);

      expect(ctx.tenant).toBe(TEST_TENANT);
      expect(ctx.actor).toBe('system');
      expect(ctx.traceId).toMatch(/^trace-\d+-[a-z0-9]+$/);
      expect(ctx.requestId).toMatch(/^req-\d+-[a-z0-9]+$/);
    });

    it('generates unique IDs for each context', () => {
      const ctx1 = createRequestContext(TEST_TENANT, TEST_USER);
      const ctx2 = createRequestContext(TEST_TENANT, TEST_USER);

      expect(ctx1.traceId).not.toBe(ctx2.traceId);
      expect(ctx1.requestId).not.toBe(ctx2.requestId);
    });
  });

  describe('type guards', () => {
    it('isSystemContext returns true for system context', () => {
      const ctx = createSystemContext(TEST_TENANT);
      expect(isSystemContext(ctx)).toBe(true);
    });

    it('isSystemContext returns false for request context', () => {
      const ctx = createRequestContext(TEST_TENANT, TEST_USER);
      expect(isSystemContext(ctx)).toBe(false);
    });

    it('isRequestContext returns true for request context', () => {
      const ctx = createRequestContext(TEST_TENANT, TEST_USER);
      expect(isRequestContext(ctx)).toBe(true);
    });

    it('isRequestContext returns false for system context', () => {
      const ctx = createSystemContext(TEST_TENANT);
      expect(isRequestContext(ctx)).toBe(false);
    });
  });
});

describe('ContextStorage', () => {
  describe('runWithContext', () => {
    it('stores and retrieves context synchronously', () => {
      const ctx = createTestContext();

      runWithContext(ctx, () => {
        const retrieved = getContext();
        expect(retrieved.tenant.id).toBe(TEST_TENANT.id);
        expect((retrieved as any).user.id).toBe(TEST_USER.id);
      });
    });

    it('stores and retrieves context asynchronously', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, async () => {
        await Promise.resolve();
        const retrieved = getContext();
        expect(retrieved.tenant.id).toBe(TEST_TENANT.id);
      });
    });

    it('returns function result', () => {
      const ctx = createTestContext();
      const result = runWithContext(ctx, () => 42);
      expect(result).toBe(42);
    });

    it('returns async function result', async () => {
      const ctx = createTestContext();
      const result = await runWithContext(ctx, async () => {
        await Promise.resolve();
        return 'async result';
      });
      expect(result).toBe('async result');
    });
  });

  describe('getContext', () => {
    it('returns null when no context via getContextOrNull', () => {
      const ctx = getContextOrNull();
      expect(ctx).toBeNull();
    });

    it('throws when accessing context outside runWithContext', () => {
      expect(() => getContext()).toThrow('No execution context available');
    });
  });

  describe('helper functions', () => {
    it('getTenantSchema returns schema', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getTenantSchema()).toBe('test');
      });
    });

    it('getTenantId returns tenant id', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getTenantId()).toBe('test-tenant-001');
      });
    });

    it('getUserId returns user id for request context', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getUserId()).toBe('test-user-001');
      });
    });

    it('getUserId returns system for system context', async () => {
      const ctx = createTestSystemContext();

      await runWithContext(ctx, () => {
        expect(getUserId()).toBe('system');
      });
    });

    it('getUserRoles returns roles for request context', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getUserRoles()).toEqual(['coordinator']);
      });
    });

    it('getUserRoles returns empty array for system context', async () => {
      const ctx = createTestSystemContext();

      await runWithContext(ctx, () => {
        expect(getUserRoles()).toEqual([]);
      });
    });

    it('getTraceId returns trace id', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getTraceId()).toBe(ctx.traceId);
      });
    });

    it('getRequestId returns request id', async () => {
      const ctx = createTestContext();

      await runWithContext(ctx, () => {
        expect(getRequestId()).toBe(ctx.requestId);
      });
    });
  });

  describe('nested contexts', () => {
    it('isolates contexts in nested calls', async () => {
      const ctx1 = createTestContext({ ...TEST_USER, id: 'user-1' });
      const ctx2 = createTestContext({ ...TEST_USER, id: 'user-2' });

      await runWithContext(ctx1, async () => {
        expect(getUserId()).toBe('user-1');

        await runWithContext(ctx2, async () => {
          expect(getUserId()).toBe('user-2');
        });

        // Back to ctx1
        expect(getUserId()).toBe('user-1');
      });
    });

    it('handles deeply nested contexts', async () => {
      const users = ['user-1', 'user-2', 'user-3'];

      const nestedCheck = async (depth: number): Promise<void> => {
        if (depth >= users.length) return;

        const ctx = createTestContext({ ...TEST_USER, id: users[depth] });
        await runWithContext(ctx, async () => {
          expect(getUserId()).toBe(users[depth]);
          await nestedCheck(depth + 1);
          expect(getUserId()).toBe(users[depth]);
        });
      };

      await nestedCheck(0);
    });
  });
});

describe('TestContext helpers', () => {
  it('creates test context with defaults', () => {
    const ctx = createTestContext();
    expect(ctx.tenant.id).toBe(TEST_TENANT.id);
    expect(ctx.user.id).toBe(TEST_USER.id);
  });

  it('creates test context with custom user', () => {
    const ctx = createTestContext(TEST_ADMIN);
    expect(ctx.user.id).toBe('test-admin-001');
    expect(ctx.user.roles).toContain('admin');
  });

  it('creates test tenant with overrides', () => {
    const tenant = createTestTenant({ name: 'Custom Tenant' });
    expect(tenant.name).toBe('Custom Tenant');
    expect(tenant.schema).toBe('test'); // preserved
  });

  it('creates test user with overrides', () => {
    const user = createTestUser({ roles: ['admin', 'manager'] });
    expect(user.roles).toEqual(['admin', 'manager']);
    expect(user.email).toBe('test@example.com'); // preserved
  });
});
