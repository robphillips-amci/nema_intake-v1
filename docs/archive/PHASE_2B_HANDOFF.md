# Phase 2B: Production Foundations

**Goal:** Add the infrastructure needed for production-scale operation: caching, background workers, concurrency control, and request context.

**Prerequisites:** Phase 2A complete (165 tests passing)

**Estimated Effort:** 3-4 days

---

## Overview

Phase 2B adds critical production foundations:

| Component | Why Needed |
|-----------|------------|
| **Request Context** | Tenant/user info must flow through all operations |
| **Manifest Cache** | Loading manifests from DB on every request won't scale |
| **Optimistic Locking** | Prevent lost updates from concurrent edits |
| **Background Worker** | Scheduled actions (escalations, SLAs) need reliable execution |
| **REST API** | HTTP endpoints for records, manifests, traces |

---

## Task 1: Request Context

Thread tenant and user context through all operations.

### 1.1 Create Context Types

**File:** `src/context/RequestContext.ts`

```typescript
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

// For system operations (background workers, migrations)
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

export function createRequestContext(
  tenant: TenantContext,
  user: UserContext
): RequestContext {
  return {
    tenant,
    user,
    traceId: generateTraceId(),
    requestId: generateRequestId(),
    startTime: new Date()
  };
}

export function createSystemContext(tenant: TenantContext): SystemContext {
  return {
    tenant,
    actor: 'system',
    traceId: generateTraceId(),
    requestId: generateRequestId(),
    startTime: new Date()
  };
}

function generateTraceId(): string {
  return `trace-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function generateRequestId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
```

### 1.2 Create Context Storage (AsyncLocalStorage)

**File:** `src/context/ContextStorage.ts`

```typescript
import { AsyncLocalStorage } from 'async_hooks';
import { ExecutionContext, RequestContext, SystemContext } from './RequestContext';

const contextStorage = new AsyncLocalStorage<ExecutionContext>();

export function runWithContext<T>(
  ctx: ExecutionContext,
  fn: () => T | Promise<T>
): T | Promise<T> {
  return contextStorage.run(ctx, fn);
}

export function getContext(): ExecutionContext {
  const ctx = contextStorage.getStore();
  if (!ctx) {
    throw new Error('No execution context available. Wrap operation in runWithContext()');
  }
  return ctx;
}

export function getContextOrNull(): ExecutionContext | null {
  return contextStorage.getStore() || null;
}

export function getTenantSchema(): string {
  return getContext().tenant.schema;
}

export function getUserId(): string {
  const ctx = getContext();
  if ('user' in ctx) {
    return ctx.user.id;
  }
  return 'system';
}

export function getTraceId(): string {
  return getContext().traceId;
}
```

### 1.3 Update Database Layer

**File:** `src/db/TenantAwareDb.ts`

```typescript
import { Pool, PoolClient } from 'pg';
import { getContext, getTenantSchema } from '../context/ContextStorage';

export class TenantAwareDb {
  constructor(private pool: Pool) {}

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      const result = await client.query(sql, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] || null;
  }

  async execute(sql: string, params?: any[]): Promise<number> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      const result = await client.query(sql, params);
      return result.rowCount || 0;
    } finally {
      client.release();
    }
  }

  async transaction<T>(fn: (client: TenantAwareClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await this.setTenantSchema(client);
      await client.query('BEGIN');
      
      const tenantClient = new TenantAwareClient(client);
      const result = await fn(tenantClient);
      
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async setTenantSchema(client: PoolClient): Promise<void> {
    const schema = getTenantSchema();
    await client.query(`SET search_path TO ${schema}, public`);
  }
}

export class TenantAwareClient {
  constructor(private client: PoolClient) {}

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const result = await this.client.query(sql, params);
    return result.rows;
  }

  async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] || null;
  }

  async execute(sql: string, params?: any[]): Promise<number> {
    const result = await this.client.query(sql, params);
    return result.rowCount || 0;
  }
}
```

### 1.4 Create Test Tenant

**File:** `src/context/TestContext.ts`

```typescript
import { TenantContext, UserContext, RequestContext, createRequestContext, createSystemContext } from './RequestContext';

export const TEST_TENANT: TenantContext = {
  id: 'test-tenant-001',
  schema: 'test',
  name: 'Test Tenant',
  settings: {
    timezone: 'America/Chicago',
    dateFormat: 'MM/DD/YYYY',
    traceLevel: 'full',
    traceSamplingRate: 1.0
  }
};

export const TEST_USER: UserContext = {
  id: 'test-user-001',
  email: 'test@example.com',
  name: 'Test User',
  roles: ['coordinator'],
  jurisdictions: ['jurisdiction-001']
};

export const TEST_ADMIN: UserContext = {
  id: 'test-admin-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  roles: ['admin'],
  jurisdictions: ['*']
};

export function createTestContext(
  user: UserContext = TEST_USER,
  tenant: TenantContext = TEST_TENANT
): RequestContext {
  return createRequestContext(tenant, user);
}

export function createTestSystemContext(
  tenant: TenantContext = TEST_TENANT
) {
  return createSystemContext(tenant);
}
```

### 1.5 Write Context Tests

**File:** `src/context/__tests__/RequestContext.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { runWithContext, getContext, getContextOrNull, getTenantSchema } from '../ContextStorage';
import { createTestContext, TEST_TENANT, TEST_USER } from '../TestContext';

describe('RequestContext', () => {
  it('should store and retrieve context', async () => {
    const ctx = createTestContext();
    
    await runWithContext(ctx, async () => {
      const retrieved = getContext();
      expect(retrieved.tenant.id).toBe(TEST_TENANT.id);
      expect(retrieved.user.id).toBe(TEST_USER.id);
    });
  });

  it('should return null when no context', () => {
    const ctx = getContextOrNull();
    expect(ctx).toBeNull();
  });

  it('should throw when accessing context outside runWithContext', () => {
    expect(() => getContext()).toThrow('No execution context available');
  });

  it('should provide tenant schema', async () => {
    const ctx = createTestContext();
    
    await runWithContext(ctx, () => {
      expect(getTenantSchema()).toBe('test');
    });
  });

  it('should isolate contexts in nested calls', async () => {
    const ctx1 = createTestContext({ ...TEST_USER, id: 'user-1' });
    const ctx2 = createTestContext({ ...TEST_USER, id: 'user-2' });
    
    await runWithContext(ctx1, async () => {
      expect(getContext().user.id).toBe('user-1');
      
      await runWithContext(ctx2, async () => {
        expect(getContext().user.id).toBe('user-2');
      });
      
      // Back to ctx1
      expect(getContext().user.id).toBe('user-1');
    });
  });
});
```

---

## Task 2: Manifest Cache

Add in-memory caching for manifests with invalidation support.

### 2.1 Create Cache Interface

**File:** `src/cache/ManifestCache.ts`

```typescript
import { EntityManifest } from '../manifest/types';

export interface CompiledManifest {
  manifest: EntityManifest;
  compiledAt: Date;
  version: string;
  hash: string;
}

export interface ManifestCache {
  get(entityName: string): Promise<CompiledManifest | null>;
  set(entityName: string, manifest: CompiledManifest): Promise<void>;
  invalidate(entityName: string): Promise<void>;
  invalidateAll(): Promise<void>;
  stats(): CacheStats;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}
```

### 2.2 Implement In-Memory Cache

**File:** `src/cache/InMemoryManifestCache.ts`

```typescript
import { ManifestCache, CompiledManifest, CacheStats } from './ManifestCache';
import { createHash } from 'crypto';

interface CacheEntry {
  manifest: CompiledManifest;
  accessedAt: Date;
}

export class InMemoryManifestCache implements ManifestCache {
  private cache: Map<string, CacheEntry> = new Map();
  private hits = 0;
  private misses = 0;
  private maxSize: number;
  private ttlMs: number;

  constructor(options: { maxSize?: number; ttlMs?: number } = {}) {
    this.maxSize = options.maxSize || 100;
    this.ttlMs = options.ttlMs || 60 * 60 * 1000; // 1 hour default
  }

  async get(entityName: string): Promise<CompiledManifest | null> {
    const key = this.makeKey(entityName);
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return null;
    }

    // Check TTL
    const age = Date.now() - entry.accessedAt.getTime();
    if (age > this.ttlMs) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    // Update access time
    entry.accessedAt = new Date();
    this.hits++;
    return entry.manifest;
  }

  async set(entityName: string, manifest: CompiledManifest): Promise<void> {
    const key = this.makeKey(entityName);

    // Evict if at capacity (LRU)
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      this.evictOldest();
    }

    this.cache.set(key, {
      manifest,
      accessedAt: new Date()
    });
  }

  async invalidate(entityName: string): Promise<void> {
    const key = this.makeKey(entityName);
    this.cache.delete(key);
  }

  async invalidateAll(): Promise<void> {
    this.cache.clear();
  }

  stats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
      hitRate: total > 0 ? this.hits / total : 0
    };
  }

  private makeKey(entityName: string): string {
    return entityName.toLowerCase();
  }

  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.cache) {
      if (entry.accessedAt.getTime() < oldestTime) {
        oldestTime = entry.accessedAt.getTime();
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }
}

export function hashManifest(manifest: EntityManifest): string {
  const content = JSON.stringify(manifest);
  return createHash('sha256').update(content).digest('hex').substring(0, 16);
}
```

### 2.3 Create Cached Manifest Loader

**File:** `src/cache/CachedManifestLoader.ts`

```typescript
import { ManifestCache, CompiledManifest } from './ManifestCache';
import { ManifestLoader } from '../manifest/ManifestLoader';
import { EntityManifest } from '../manifest/types';
import { hashManifest } from './InMemoryManifestCache';

export class CachedManifestLoader {
  constructor(
    private cache: ManifestCache,
    private loader: ManifestLoader
  ) {}

  async load(entityName: string): Promise<EntityManifest> {
    // Try cache first
    const cached = await this.cache.get(entityName);
    if (cached) {
      return cached.manifest;
    }

    // Load from source
    const manifest = await this.loader.load(entityName);

    // Cache it
    const compiled: CompiledManifest = {
      manifest,
      compiledAt: new Date(),
      version: manifest.version || '1.0.0',
      hash: hashManifest(manifest)
    };
    await this.cache.set(entityName, compiled);

    return manifest;
  }

  async invalidate(entityName: string): Promise<void> {
    await this.cache.invalidate(entityName);
  }

  async invalidateAll(): Promise<void> {
    await this.cache.invalidateAll();
  }

  getStats() {
    return this.cache.stats();
  }
}
```

### 2.4 Write Cache Tests

**File:** `src/cache/__tests__/ManifestCache.test.ts`

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryManifestCache, hashManifest } from '../InMemoryManifestCache';
import { CompiledManifest } from '../ManifestCache';

describe('InMemoryManifestCache', () => {
  let cache: InMemoryManifestCache;

  const createTestManifest = (entity: string): CompiledManifest => ({
    manifest: {
      entity,
      namespace: 'test',
      version: '1.0.0',
      fields: [],
      capabilities: [],
      lifecycle: { states: ['draft'], initial: 'draft', transitions: [] }
    } as any,
    compiledAt: new Date(),
    version: '1.0.0',
    hash: 'test-hash'
  });

  beforeEach(() => {
    cache = new InMemoryManifestCache({ maxSize: 3, ttlMs: 1000 });
  });

  it('should return null for missing entries', async () => {
    const result = await cache.get('NonExistent');
    expect(result).toBeNull();
  });

  it('should store and retrieve manifests', async () => {
    const manifest = createTestManifest('TestEntity');
    await cache.set('TestEntity', manifest);
    
    const result = await cache.get('TestEntity');
    expect(result).not.toBeNull();
    expect(result!.manifest.entity).toBe('TestEntity');
  });

  it('should be case-insensitive', async () => {
    const manifest = createTestManifest('TestEntity');
    await cache.set('TestEntity', manifest);
    
    const result = await cache.get('testentity');
    expect(result).not.toBeNull();
  });

  it('should invalidate specific entries', async () => {
    const manifest = createTestManifest('TestEntity');
    await cache.set('TestEntity', manifest);
    
    await cache.invalidate('TestEntity');
    
    const result = await cache.get('TestEntity');
    expect(result).toBeNull();
  });

  it('should invalidate all entries', async () => {
    await cache.set('Entity1', createTestManifest('Entity1'));
    await cache.set('Entity2', createTestManifest('Entity2'));
    
    await cache.invalidateAll();
    
    expect(await cache.get('Entity1')).toBeNull();
    expect(await cache.get('Entity2')).toBeNull();
  });

  it('should evict oldest entry when at capacity', async () => {
    await cache.set('Entity1', createTestManifest('Entity1'));
    await cache.set('Entity2', createTestManifest('Entity2'));
    await cache.set('Entity3', createTestManifest('Entity3'));
    
    // Access Entity1 to make it more recent
    await cache.get('Entity1');
    
    // Add Entity4, should evict Entity2 (oldest)
    await cache.set('Entity4', createTestManifest('Entity4'));
    
    expect(await cache.get('Entity1')).not.toBeNull();
    expect(await cache.get('Entity2')).toBeNull(); // Evicted
    expect(await cache.get('Entity3')).not.toBeNull();
    expect(await cache.get('Entity4')).not.toBeNull();
  });

  it('should expire entries after TTL', async () => {
    cache = new InMemoryManifestCache({ maxSize: 10, ttlMs: 50 });
    
    await cache.set('TestEntity', createTestManifest('TestEntity'));
    
    // Immediately available
    expect(await cache.get('TestEntity')).not.toBeNull();
    
    // Wait for TTL
    await new Promise(resolve => setTimeout(resolve, 60));
    
    // Should be expired
    expect(await cache.get('TestEntity')).toBeNull();
  });

  it('should track cache stats', async () => {
    await cache.set('Entity1', createTestManifest('Entity1'));
    
    await cache.get('Entity1'); // Hit
    await cache.get('Entity1'); // Hit
    await cache.get('Entity2'); // Miss
    
    const stats = cache.stats();
    expect(stats.hits).toBe(2);
    expect(stats.misses).toBe(1);
    expect(stats.hitRate).toBeCloseTo(0.67, 1);
  });
});

describe('hashManifest', () => {
  it('should produce consistent hashes', () => {
    const manifest = { entity: 'Test', fields: [] };
    const hash1 = hashManifest(manifest as any);
    const hash2 = hashManifest(manifest as any);
    expect(hash1).toBe(hash2);
  });

  it('should produce different hashes for different manifests', () => {
    const manifest1 = { entity: 'Test1', fields: [] };
    const manifest2 = { entity: 'Test2', fields: [] };
    const hash1 = hashManifest(manifest1 as any);
    const hash2 = hashManifest(manifest2 as any);
    expect(hash1).not.toBe(hash2);
  });
});
```

---

## Task 3: Optimistic Locking

Add version-based concurrency control to prevent lost updates.

### 3.1 Add Version to Record Types

**File:** `src/record/types.ts` (update existing)

```typescript
export interface RecordData {
  id: string;
  entity: string;
  
  // System fields
  sys_version: number;           // ADD THIS
  sys_state: string;
  sys_created_at: Date;
  sys_created_by: string;
  sys_updated_at: Date;
  sys_updated_by: string;
  
  // Domain + capability fields
  data: Record<string, any>;
}

export interface RecordUpdateOptions {
  expectedVersion?: number;      // For optimistic locking
}
```

### 3.2 Create Concurrency Error

**File:** `src/errors/ConcurrencyError.ts`

```typescript
export class ConcurrencyError extends Error {
  readonly code = 'CONCURRENCY_ERROR';
  
  constructor(
    public readonly recordId: string,
    public readonly expectedVersion: number,
    public readonly actualVersion: number
  ) {
    super(
      `Record ${recordId} was modified by another process. ` +
      `Expected version ${expectedVersion}, found ${actualVersion}. ` +
      `Please refresh and retry.`
    );
    this.name = 'ConcurrencyError';
  }
}

export class RecordNotFoundError extends Error {
  readonly code = 'NOT_FOUND';
  
  constructor(
    public readonly recordId: string,
    public readonly entity: string
  ) {
    super(`Record ${recordId} not found in ${entity}`);
    this.name = 'RecordNotFoundError';
  }
}
```

### 3.3 Update Record Repository

**File:** `src/record/RecordRepository.ts` (update existing or create)

```typescript
import { RecordData, RecordUpdateOptions } from './types';
import { ConcurrencyError, RecordNotFoundError } from '../errors/ConcurrencyError';
import { TenantAwareDb } from '../db/TenantAwareDb';
import { getContext, getUserId } from '../context/ContextStorage';

export class RecordRepository {
  constructor(private db: TenantAwareDb) {}

  async findById(entity: string, id: string): Promise<RecordData | null> {
    const tableName = this.getTableName(entity);
    const rows = await this.db.query<RecordData>(
      `SELECT * FROM ${tableName} WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  async create(entity: string, data: Record<string, any>): Promise<RecordData> {
    const tableName = this.getTableName(entity);
    const userId = getUserId();
    const now = new Date();

    const record: Partial<RecordData> = {
      id: data.id || generateId(),
      sys_version: 1,
      sys_state: data.sys_state || 'draft',
      sys_created_at: now,
      sys_created_by: userId,
      sys_updated_at: now,
      sys_updated_by: userId,
      data
    };

    // Build INSERT dynamically based on fields
    const columns = Object.keys(record);
    const values = Object.values(record);
    const placeholders = columns.map((_, i) => `$${i + 1}`);

    const rows = await this.db.query<RecordData>(
      `INSERT INTO ${tableName} (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING *`,
      values
    );

    return rows[0];
  }

  async update(
    entity: string,
    id: string,
    changes: Record<string, any>,
    options: RecordUpdateOptions = {}
  ): Promise<RecordData> {
    const tableName = this.getTableName(entity);
    const userId = getUserId();

    return this.db.transaction(async (client) => {
      // If expectedVersion provided, use optimistic locking
      if (options.expectedVersion !== undefined) {
        const result = await client.query<RecordData>(
          `UPDATE ${tableName}
           SET data = data || $1,
               sys_version = sys_version + 1,
               sys_updated_at = NOW(),
               sys_updated_by = $2
           WHERE id = $3 AND sys_version = $4
           RETURNING *`,
          [JSON.stringify(changes), userId, id, options.expectedVersion]
        );

        if (result.length === 0) {
          // Check if record exists
          const existing = await client.queryOne<RecordData>(
            `SELECT sys_version FROM ${tableName} WHERE id = $1`,
            [id]
          );

          if (!existing) {
            throw new RecordNotFoundError(id, entity);
          }

          throw new ConcurrencyError(id, options.expectedVersion, existing.sys_version);
        }

        return result[0];
      }

      // No version check - just update
      const result = await client.query<RecordData>(
        `UPDATE ${tableName}
         SET data = data || $1,
             sys_version = sys_version + 1,
             sys_updated_at = NOW(),
             sys_updated_by = $2
         WHERE id = $3
         RETURNING *`,
        [JSON.stringify(changes), userId, id]
      );

      if (result.length === 0) {
        throw new RecordNotFoundError(id, entity);
      }

      return result[0];
    });
  }

  async updateState(
    entity: string,
    id: string,
    newState: string,
    options: RecordUpdateOptions = {}
  ): Promise<RecordData> {
    const tableName = this.getTableName(entity);
    const userId = getUserId();

    return this.db.transaction(async (client) => {
      if (options.expectedVersion !== undefined) {
        const result = await client.query<RecordData>(
          `UPDATE ${tableName}
           SET sys_state = $1,
               sys_version = sys_version + 1,
               sys_updated_at = NOW(),
               sys_updated_by = $2
           WHERE id = $3 AND sys_version = $4
           RETURNING *`,
          [newState, userId, id, options.expectedVersion]
        );

        if (result.length === 0) {
          const existing = await client.queryOne<RecordData>(
            `SELECT sys_version FROM ${tableName} WHERE id = $1`,
            [id]
          );

          if (!existing) {
            throw new RecordNotFoundError(id, entity);
          }

          throw new ConcurrencyError(id, options.expectedVersion, existing.sys_version);
        }

        return result[0];
      }

      const result = await client.query<RecordData>(
        `UPDATE ${tableName}
         SET sys_state = $1,
             sys_version = sys_version + 1,
             sys_updated_at = NOW(),
             sys_updated_by = $2
         WHERE id = $3
         RETURNING *`,
        [newState, userId, id]
      );

      if (result.length === 0) {
        throw new RecordNotFoundError(id, entity);
      }

      return result[0];
    });
  }

  private getTableName(entity: string): string {
    // Convert PascalCase to snake_case with prefix
    return 'em_' + entity
      .replace(/([A-Z])/g, '_$1')
      .toLowerCase()
      .replace(/^_/, '');
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
```

### 3.4 Write Concurrency Tests

**File:** `src/record/__tests__/Concurrency.test.ts`

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { RecordRepository } from '../RecordRepository';
import { ConcurrencyError, RecordNotFoundError } from '../../errors/ConcurrencyError';
import { runWithContext } from '../../context/ContextStorage';
import { createTestContext } from '../../context/TestContext';
// Assume test DB setup exists

describe('Optimistic Locking', () => {
  let repo: RecordRepository;
  const ctx = createTestContext();

  beforeEach(async () => {
    // Setup test DB and repo
    // repo = new RecordRepository(testDb);
  });

  it('should increment version on update', async () => {
    await runWithContext(ctx, async () => {
      const record = await repo.create('ResourceRequest', {
        title: 'Test Request'
      });
      
      expect(record.sys_version).toBe(1);
      
      const updated = await repo.update('ResourceRequest', record.id, {
        title: 'Updated Title'
      });
      
      expect(updated.sys_version).toBe(2);
    });
  });

  it('should succeed with correct expected version', async () => {
    await runWithContext(ctx, async () => {
      const record = await repo.create('ResourceRequest', {
        title: 'Test Request'
      });
      
      const updated = await repo.update(
        'ResourceRequest',
        record.id,
        { title: 'Updated Title' },
        { expectedVersion: 1 }
      );
      
      expect(updated.sys_version).toBe(2);
    });
  });

  it('should throw ConcurrencyError with wrong version', async () => {
    await runWithContext(ctx, async () => {
      const record = await repo.create('ResourceRequest', {
        title: 'Test Request'
      });
      
      // Update to version 2
      await repo.update('ResourceRequest', record.id, {
        title: 'First Update'
      });
      
      // Try to update with stale version 1
      await expect(
        repo.update(
          'ResourceRequest',
          record.id,
          { title: 'Stale Update' },
          { expectedVersion: 1 }
        )
      ).rejects.toThrow(ConcurrencyError);
    });
  });

  it('should throw RecordNotFoundError for missing record', async () => {
    await runWithContext(ctx, async () => {
      await expect(
        repo.update(
          'ResourceRequest',
          'nonexistent-id',
          { title: 'Update' },
          { expectedVersion: 1 }
        )
      ).rejects.toThrow(RecordNotFoundError);
    });
  });

  it('should handle concurrent updates correctly', async () => {
    await runWithContext(ctx, async () => {
      const record = await repo.create('ResourceRequest', {
        title: 'Test Request'
      });
      
      // Simulate two concurrent reads
      const version = record.sys_version;
      
      // First update succeeds
      await repo.update(
        'ResourceRequest',
        record.id,
        { title: 'Update A' },
        { expectedVersion: version }
      );
      
      // Second update fails (stale)
      await expect(
        repo.update(
          'ResourceRequest',
          record.id,
          { title: 'Update B' },
          { expectedVersion: version }
        )
      ).rejects.toThrow(ConcurrencyError);
    });
  });
});
```

---

## Task 4: Background Worker

Implement a worker to process scheduled actions (escalations, SLA checks).

### 4.1 Create Scheduled Action Types

**File:** `src/worker/types.ts`

```typescript
export interface ScheduledAction {
  id: string;
  tenant_id: string;
  record_id: string;
  entity_name: string;
  capability: string;
  action_type: string;
  scheduled_for: Date;
  parameters: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  locked_by: string | null;
  locked_at: Date | null;
  attempts: number;
  last_error: string | null;
  created_at: Date;
  executed_at: Date | null;
}

export interface WorkerConfig {
  instanceId: string;
  batchSize: number;
  pollIntervalMs: number;
  maxAttempts: number;
  retryDelayMs: number;
  lockTimeoutMs: number;
}

export const DEFAULT_WORKER_CONFIG: WorkerConfig = {
  instanceId: `worker-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
  batchSize: 100,
  pollIntervalMs: 1000,
  maxAttempts: 3,
  retryDelayMs: 5 * 60 * 1000, // 5 minutes
  lockTimeoutMs: 5 * 60 * 1000  // 5 minutes
};
```

### 4.2 Create Scheduled Action Repository

**File:** `src/worker/ScheduledActionRepository.ts`

```typescript
import { Pool } from 'pg';
import { ScheduledAction } from './types';

export class ScheduledActionRepository {
  constructor(private pool: Pool) {}

  async claimBatch(
    workerId: string,
    batchSize: number
  ): Promise<ScheduledAction[]> {
    const client = await this.pool.connect();
    try {
      // Use FOR UPDATE SKIP LOCKED to safely claim actions
      const result = await client.query<ScheduledAction>(`
        UPDATE _scheduled_action
        SET 
          status = 'processing',
          locked_by = $1,
          locked_at = NOW()
        WHERE id IN (
          SELECT id FROM _scheduled_action
          WHERE scheduled_for <= NOW()
            AND status = 'pending'
          ORDER BY scheduled_for
          LIMIT $2
          FOR UPDATE SKIP LOCKED
        )
        RETURNING *
      `, [workerId, batchSize]);

      return result.rows;
    } finally {
      client.release();
    }
  }

  async markCompleted(id: string): Promise<void> {
    await this.pool.query(`
      UPDATE _scheduled_action
      SET 
        status = 'completed',
        executed_at = NOW(),
        locked_by = NULL,
        locked_at = NULL
      WHERE id = $1
    `, [id]);
  }

  async markFailed(
    id: string,
    error: string,
    maxAttempts: number,
    retryDelayMs: number
  ): Promise<void> {
    await this.pool.query(`
      UPDATE _scheduled_action
      SET 
        status = CASE 
          WHEN attempts >= $2 THEN 'failed' 
          ELSE 'pending' 
        END,
        attempts = attempts + 1,
        last_error = $3,
        locked_by = NULL,
        locked_at = NULL,
        scheduled_for = CASE 
          WHEN attempts >= $2 THEN scheduled_for 
          ELSE NOW() + ($4 || ' milliseconds')::INTERVAL
        END
      WHERE id = $1
    `, [id, maxAttempts, error, retryDelayMs]);
  }

  async cancel(recordId: string, capability: string): Promise<number> {
    const result = await this.pool.query(`
      UPDATE _scheduled_action
      SET status = 'cancelled'
      WHERE record_id = $1 
        AND capability = $2 
        AND status = 'pending'
    `, [recordId, capability]);
    return result.rowCount || 0;
  }

  async schedule(action: Omit<ScheduledAction, 'id' | 'status' | 'locked_by' | 'locked_at' | 'attempts' | 'last_error' | 'created_at' | 'executed_at'>): Promise<ScheduledAction> {
    const result = await this.pool.query<ScheduledAction>(`
      INSERT INTO _scheduled_action (
        tenant_id, record_id, entity_name, capability, 
        action_type, scheduled_for, parameters
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      action.tenant_id,
      action.record_id,
      action.entity_name,
      action.capability,
      action.action_type,
      action.scheduled_for,
      JSON.stringify(action.parameters)
    ]);
    return result.rows[0];
  }

  async releaseStale(lockTimeoutMs: number): Promise<number> {
    const result = await this.pool.query(`
      UPDATE _scheduled_action
      SET 
        status = 'pending',
        locked_by = NULL,
        locked_at = NULL
      WHERE status = 'processing'
        AND locked_at < NOW() - ($1 || ' milliseconds')::INTERVAL
    `, [lockTimeoutMs]);
    return result.rowCount || 0;
  }

  async getPendingCount(): Promise<number> {
    const result = await this.pool.query<{ count: string }>(`
      SELECT COUNT(*) as count FROM _scheduled_action WHERE status = 'pending'
    `);
    return parseInt(result.rows[0].count, 10);
  }

  async getFailedActions(limit: number = 100): Promise<ScheduledAction[]> {
    const result = await this.pool.query<ScheduledAction>(`
      SELECT * FROM _scheduled_action
      WHERE status = 'failed'
      ORDER BY scheduled_for DESC
      LIMIT $1
    `, [limit]);
    return result.rows;
  }
}
```

### 4.3 Create Worker

**File:** `src/worker/ScheduledActionWorker.ts`

```typescript
import { ScheduledActionRepository } from './ScheduledActionRepository';
import { ScheduledAction, WorkerConfig, DEFAULT_WORKER_CONFIG } from './types';
import { runWithContext } from '../context/ContextStorage';
import { createSystemContext, TenantContext } from '../context/RequestContext';
import { CachedManifestLoader } from '../cache/CachedManifestLoader';
import { CapabilityEvaluator } from '../capabilities/CapabilityEvaluator';
import { RecordRepository } from '../record/RecordRepository';

export interface WorkerDependencies {
  actionRepo: ScheduledActionRepository;
  manifestLoader: CachedManifestLoader;
  evaluator: CapabilityEvaluator;
  recordRepo: RecordRepository;
  tenantLoader: (tenantId: string) => Promise<TenantContext>;
}

export class ScheduledActionWorker {
  private running = false;
  private config: WorkerConfig;
  private deps: WorkerDependencies;
  private stats = {
    processed: 0,
    succeeded: 0,
    failed: 0,
    errors: 0
  };

  constructor(
    deps: WorkerDependencies,
    config: Partial<WorkerConfig> = {}
  ) {
    this.deps = deps;
    this.config = { ...DEFAULT_WORKER_CONFIG, ...config };
  }

  async start(): Promise<void> {
    if (this.running) {
      throw new Error('Worker already running');
    }

    this.running = true;
    console.log(`Worker ${this.config.instanceId} starting...`);

    while (this.running) {
      try {
        // Release any stale locks
        const released = await this.deps.actionRepo.releaseStale(this.config.lockTimeoutMs);
        if (released > 0) {
          console.log(`Released ${released} stale locks`);
        }

        // Process a batch
        await this.processBatch();
      } catch (error) {
        console.error('Worker error:', error);
        this.stats.errors++;
      }

      // Wait before next poll
      await this.sleep(this.config.pollIntervalMs);
    }

    console.log(`Worker ${this.config.instanceId} stopped`);
  }

  stop(): void {
    this.running = false;
  }

  getStats() {
    return { ...this.stats, instanceId: this.config.instanceId };
  }

  private async processBatch(): Promise<void> {
    const actions = await this.deps.actionRepo.claimBatch(
      this.config.instanceId,
      this.config.batchSize
    );

    if (actions.length === 0) {
      return;
    }

    console.log(`Processing ${actions.length} actions...`);

    for (const action of actions) {
      await this.processAction(action);
    }
  }

  private async processAction(action: ScheduledAction): Promise<void> {
    this.stats.processed++;

    try {
      // Load tenant context
      const tenant = await this.deps.tenantLoader(action.tenant_id);
      const ctx = createSystemContext(tenant);

      await runWithContext(ctx, async () => {
        // Load record
        const record = await this.deps.recordRepo.findById(
          action.entity_name,
          action.record_id
        );

        if (!record) {
          throw new Error(`Record ${action.record_id} not found`);
        }

        // Load manifest
        const manifest = await this.deps.manifestLoader.load(action.entity_name);

        // Execute the capability action
        await this.executeCapabilityAction(action, record, manifest);
      });

      // Mark success
      await this.deps.actionRepo.markCompleted(action.id);
      this.stats.succeeded++;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`Action ${action.id} failed:`, errorMessage);

      await this.deps.actionRepo.markFailed(
        action.id,
        errorMessage,
        this.config.maxAttempts,
        this.config.retryDelayMs
      );
      this.stats.failed++;
    }
  }

  private async executeCapabilityAction(
    action: ScheduledAction,
    record: any,
    manifest: any
  ): Promise<void> {
    switch (action.action_type) {
      case 'escalation_check':
        await this.handleEscalationCheck(action, record, manifest);
        break;

      case 'sla_check':
        await this.handleSlaCheck(action, record, manifest);
        break;

      default:
        throw new Error(`Unknown action type: ${action.action_type}`);
    }
  }

  private async handleEscalationCheck(
    action: ScheduledAction,
    record: any,
    manifest: any
  ): Promise<void> {
    // Check if escalation should fire
    // This integrates with your existing escalation capability
    console.log(`Executing escalation check for record ${record.id}`);

    // Re-evaluate capabilities to see if escalation condition still applies
    const result = await this.deps.evaluator.evaluate(manifest, record, 'timer');

    // Find escalation action in results
    const escalationAction = result.actions.find(
      a => a.capability === 'escalation_capable' && a.type === 'escalate'
    );

    if (escalationAction) {
      // Execute escalation (notification, reassignment, etc.)
      console.log(`Escalating record ${record.id}:`, escalationAction);
      // TODO: Integrate with notification system
    }
  }

  private async handleSlaCheck(
    action: ScheduledAction,
    record: any,
    manifest: any
  ): Promise<void> {
    console.log(`Executing SLA check for record ${record.id}`);

    // Check if SLA is breached
    const result = await this.deps.evaluator.evaluate(manifest, record, 'timer');

    const slaAction = result.actions.find(
      a => a.capability === 'sla_capable' && a.type === 'breach'
    );

    if (slaAction) {
      // Mark SLA as breached
      await this.deps.recordRepo.update(
        action.entity_name,
        record.id,
        { sla_breached: true }
      );
      console.log(`SLA breached for record ${record.id}`);
      // TODO: Integrate with notification system
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### 4.4 Create Worker Tests

**File:** `src/worker/__tests__/ScheduledActionWorker.test.ts`

```typescript
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ScheduledActionWorker, WorkerDependencies } from '../ScheduledActionWorker';
import { ScheduledActionRepository } from '../ScheduledActionRepository';
import { ScheduledAction } from '../types';

describe('ScheduledActionWorker', () => {
  let worker: ScheduledActionWorker;
  let mockDeps: WorkerDependencies;
  let claimedActions: ScheduledAction[];

  beforeEach(() => {
    claimedActions = [];
    
    mockDeps = {
      actionRepo: {
        claimBatch: vi.fn().mockImplementation(async () => {
          const actions = claimedActions;
          claimedActions = []; // Clear after claiming
          return actions;
        }),
        markCompleted: vi.fn().mockResolvedValue(undefined),
        markFailed: vi.fn().mockResolvedValue(undefined),
        releaseStale: vi.fn().mockResolvedValue(0),
        schedule: vi.fn(),
        cancel: vi.fn(),
        getPendingCount: vi.fn(),
        getFailedActions: vi.fn()
      } as unknown as ScheduledActionRepository,
      
      manifestLoader: {
        load: vi.fn().mockResolvedValue({
          entity: 'ResourceRequest',
          capabilities: []
        })
      } as any,
      
      evaluator: {
        evaluate: vi.fn().mockResolvedValue({
          actions: [],
          trace: []
        })
      } as any,
      
      recordRepo: {
        findById: vi.fn().mockResolvedValue({
          id: 'record-1',
          sys_state: 'submitted'
        }),
        update: vi.fn().mockResolvedValue({})
      } as any,
      
      tenantLoader: vi.fn().mockResolvedValue({
        id: 'tenant-1',
        schema: 'test',
        name: 'Test Tenant',
        settings: { traceLevel: 'full' }
      })
    };

    worker = new ScheduledActionWorker(mockDeps, {
      pollIntervalMs: 10, // Fast for tests
      batchSize: 10
    });
  });

  afterEach(() => {
    worker.stop();
  });

  it('should process pending actions', async () => {
    claimedActions = [{
      id: 'action-1',
      tenant_id: 'tenant-1',
      record_id: 'record-1',
      entity_name: 'ResourceRequest',
      capability: 'escalation_capable',
      action_type: 'escalation_check',
      scheduled_for: new Date(),
      parameters: {},
      status: 'pending',
      locked_by: null,
      locked_at: null,
      attempts: 0,
      last_error: null,
      created_at: new Date(),
      executed_at: null
    }];

    // Start worker and let it process
    const workerPromise = worker.start();
    await new Promise(resolve => setTimeout(resolve, 50));
    worker.stop();
    await workerPromise;

    expect(mockDeps.actionRepo.claimBatch).toHaveBeenCalled();
    expect(mockDeps.actionRepo.markCompleted).toHaveBeenCalledWith('action-1');
  });

  it('should handle action failures', async () => {
    claimedActions = [{
      id: 'action-1',
      tenant_id: 'tenant-1',
      record_id: 'nonexistent',
      entity_name: 'ResourceRequest',
      capability: 'escalation_capable',
      action_type: 'escalation_check',
      scheduled_for: new Date(),
      parameters: {},
      status: 'pending',
      locked_by: null,
      locked_at: null,
      attempts: 0,
      last_error: null,
      created_at: new Date(),
      executed_at: null
    }];

    // Make record lookup fail
    mockDeps.recordRepo.findById = vi.fn().mockResolvedValue(null);

    const workerPromise = worker.start();
    await new Promise(resolve => setTimeout(resolve, 50));
    worker.stop();
    await workerPromise;

    expect(mockDeps.actionRepo.markFailed).toHaveBeenCalled();
  });

  it('should track processing stats', async () => {
    claimedActions = [{
      id: 'action-1',
      tenant_id: 'tenant-1',
      record_id: 'record-1',
      entity_name: 'ResourceRequest',
      capability: 'escalation_capable',
      action_type: 'escalation_check',
      scheduled_for: new Date(),
      parameters: {},
      status: 'pending',
      locked_by: null,
      locked_at: null,
      attempts: 0,
      last_error: null,
      created_at: new Date(),
      executed_at: null
    }];

    const workerPromise = worker.start();
    await new Promise(resolve => setTimeout(resolve, 50));
    worker.stop();
    await workerPromise;

    const stats = worker.getStats();
    expect(stats.processed).toBe(1);
    expect(stats.succeeded).toBe(1);
  });

  it('should release stale locks on startup', async () => {
    const workerPromise = worker.start();
    await new Promise(resolve => setTimeout(resolve, 50));
    worker.stop();
    await workerPromise;

    expect(mockDeps.actionRepo.releaseStale).toHaveBeenCalled();
  });
});
```

---

## Task 5: Database Schema Updates

Add the required tables and columns for production features.

### 5.1 Create Migration

**File:** `migrations/002_production_foundations.sql`

```sql
-- ═══════════════════════════════════════════════════════════════
-- Migration: Production Foundations
-- Version: 002
-- Date: 2025-01-21
-- ═══════════════════════════════════════════════════════════════

-- Add version column to records table (if using single records table)
ALTER TABLE records ADD COLUMN IF NOT EXISTS sys_version INTEGER NOT NULL DEFAULT 1;

-- Create index for version lookups
CREATE INDEX IF NOT EXISTS idx_records_version ON records(id, sys_version);

-- ═══════════════════════════════════════════════════════════════
-- Scheduled Actions Table
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _scheduled_action (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  record_id UUID NOT NULL,
  entity_name VARCHAR(100) NOT NULL,
  capability VARCHAR(100) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  scheduled_for TIMESTAMP NOT NULL,
  parameters JSONB DEFAULT '{}',
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  locked_by VARCHAR(100),
  locked_at TIMESTAMP,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  executed_at TIMESTAMP
);

-- Index for worker polling
CREATE INDEX IF NOT EXISTS idx_scheduled_pending 
  ON _scheduled_action(scheduled_for, status) 
  WHERE status = 'pending';

-- Index for record lookups (cancellation)
CREATE INDEX IF NOT EXISTS idx_scheduled_record 
  ON _scheduled_action(record_id, capability);

-- Index for stale lock detection
CREATE INDEX IF NOT EXISTS idx_scheduled_locked 
  ON _scheduled_action(locked_at) 
  WHERE status = 'processing';

-- ═══════════════════════════════════════════════════════════════
-- Tenants Table (for multi-tenancy)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _tenant (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  schema_name VARCHAR(100) NOT NULL UNIQUE,
  subdomain VARCHAR(100) UNIQUE,
  settings JSONB DEFAULT '{
    "timezone": "UTC",
    "dateFormat": "YYYY-MM-DD",
    "traceLevel": "full",
    "traceSamplingRate": 1.0
  }',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Insert test tenant
INSERT INTO _tenant (id, name, schema_name)
VALUES ('00000000-0000-0000-0000-000000000001', 'Test Tenant', 'test')
ON CONFLICT (schema_name) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- Cache Stats Table (optional - for monitoring)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _cache_stats (
  id SERIAL PRIMARY KEY,
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  cache_type VARCHAR(50) NOT NULL,
  hits INTEGER NOT NULL,
  misses INTEGER NOT NULL,
  size INTEGER NOT NULL,
  hit_rate DECIMAL(5, 4)
);

-- ═══════════════════════════════════════════════════════════════
-- Worker Stats Table (optional - for monitoring)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS _worker_stats (
  id SERIAL PRIMARY KEY,
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  worker_id VARCHAR(100) NOT NULL,
  processed INTEGER NOT NULL,
  succeeded INTEGER NOT NULL,
  failed INTEGER NOT NULL,
  errors INTEGER NOT NULL
);
```

---

## Task 6: Integration

Wire everything together and update existing code.

### 6.1 Create Application Container

**File:** `src/container.ts`

```typescript
import { Pool } from 'pg';
import { TenantAwareDb } from './db/TenantAwareDb';
import { InMemoryManifestCache } from './cache/InMemoryManifestCache';
import { CachedManifestLoader } from './cache/CachedManifestLoader';
import { ManifestLoader } from './manifest/ManifestLoader';
import { RecordRepository } from './record/RecordRepository';
import { CapabilityRegistry } from './capabilities/CapabilityRegistry';
import { CapabilityEvaluator } from './capabilities/CapabilityEvaluator';
import { ScheduledActionRepository } from './worker/ScheduledActionRepository';
import { ScheduledActionWorker, WorkerDependencies } from './worker/ScheduledActionWorker';
import { TenantContext } from './context/RequestContext';

export interface AppContainer {
  pool: Pool;
  db: TenantAwareDb;
  manifestCache: InMemoryManifestCache;
  manifestLoader: CachedManifestLoader;
  recordRepo: RecordRepository;
  capabilityRegistry: CapabilityRegistry;
  evaluator: CapabilityEvaluator;
  actionRepo: ScheduledActionRepository;
  
  createWorker(): ScheduledActionWorker;
  shutdown(): Promise<void>;
}

export async function createContainer(config: {
  databaseUrl: string;
  cacheMaxSize?: number;
  cacheTtlMs?: number;
}): Promise<AppContainer> {
  // Create connection pool
  const pool = new Pool({
    connectionString: config.databaseUrl,
    max: 20
  });

  // Test connection
  await pool.query('SELECT 1');

  // Create instances
  const db = new TenantAwareDb(pool);
  const manifestCache = new InMemoryManifestCache({
    maxSize: config.cacheMaxSize || 100,
    ttlMs: config.cacheTtlMs || 60 * 60 * 1000
  });
  
  // Assuming ManifestLoader exists from Phase 2A
  const baseLoader = new ManifestLoader(/* your config */);
  const manifestLoader = new CachedManifestLoader(manifestCache, baseLoader);
  
  const recordRepo = new RecordRepository(db);
  const capabilityRegistry = new CapabilityRegistry();
  const evaluator = new CapabilityEvaluator(capabilityRegistry);
  const actionRepo = new ScheduledActionRepository(pool);

  // Tenant loader
  const tenantLoader = async (tenantId: string): Promise<TenantContext> => {
    const result = await pool.query<any>(
      'SELECT * FROM _tenant WHERE id = $1',
      [tenantId]
    );
    if (!result.rows[0]) {
      throw new Error(`Tenant ${tenantId} not found`);
    }
    const tenant = result.rows[0];
    return {
      id: tenant.id,
      schema: tenant.schema_name,
      name: tenant.name,
      settings: tenant.settings
    };
  };

  const createWorker = () => {
    const deps: WorkerDependencies = {
      actionRepo,
      manifestLoader,
      evaluator,
      recordRepo,
      tenantLoader
    };
    return new ScheduledActionWorker(deps);
  };

  return {
    pool,
    db,
    manifestCache,
    manifestLoader,
    recordRepo,
    capabilityRegistry,
    evaluator,
    actionRepo,
    createWorker,
    shutdown: async () => {
      await pool.end();
    }
  };
}
```

### 6.2 Update Capability Evaluator to Schedule Actions

**File:** Update `src/capabilities/CapabilityEvaluator.ts`

Add method to schedule timer-based actions:

```typescript
// Add to CapabilityEvaluator class

scheduleTimerActions(
  manifest: EntityManifest,
  record: RecordData,
  actionRepo: ScheduledActionRepository,
  tenantId: string
): Promise<void> {
  const scheduledActions: Array<{
    capability: string;
    actionType: string;
    scheduledFor: Date;
    parameters: Record<string, any>;
  }> = [];

  // Check escalation capability
  const escalationBinding = manifest.capabilities.find(
    c => c.capability === 'escalation_capable'
  );
  if (escalationBinding && this.isCapabilityActive(escalationBinding, record)) {
    const config = escalationBinding.config || {};
    const thresholdMinutes = config.threshold_minutes || 15;
    
    // Check if paused due to conflict resolution
    const isPaused = this.isEscalationPaused(manifest, record);
    
    if (!isPaused) {
      scheduledActions.push({
        capability: 'escalation_capable',
        actionType: 'escalation_check',
        scheduledFor: new Date(Date.now() + thresholdMinutes * 60 * 1000),
        parameters: { threshold_minutes: thresholdMinutes }
      });
    }
  }

  // Check SLA capability
  const slaBinding = manifest.capabilities.find(
    c => c.capability === 'sla_capable'
  );
  if (slaBinding && this.isCapabilityActive(slaBinding, record)) {
    const config = slaBinding.config || {};
    const targetMinutes = this.getSlaTarget(config, record);
    
    if (targetMinutes) {
      scheduledActions.push({
        capability: 'sla_capable',
        actionType: 'sla_check',
        scheduledFor: new Date(Date.now() + targetMinutes * 60 * 1000),
        parameters: { target_minutes: targetMinutes }
      });
    }
  }

  // Schedule all actions
  return Promise.all(
    scheduledActions.map(action =>
      actionRepo.schedule({
        tenant_id: tenantId,
        record_id: record.id,
        entity_name: manifest.entity,
        capability: action.capability,
        action_type: action.actionType,
        scheduled_for: action.scheduledFor,
        parameters: action.parameters
      })
    )
  ).then(() => {});
}

private isEscalationPaused(manifest: EntityManifest, record: RecordData): boolean {
  // Check if approval is pending and resolution says pause
  const resolution = manifest.conflict_resolutions?.find(
    r => r.capabilities.includes('escalation_capable') &&
         r.capabilities.includes('approval_capable')
  );
  
  if (resolution?.resolution === 'pause_escalation_during_approval') {
    const approvalState = record.data?.approval_state;
    if (approvalState === 'pending') {
      return true;
    }
  }
  
  return false;
}

private getSlaTarget(config: any, record: RecordData): number | null {
  const targets = config.target_minutes;
  if (!targets) return null;
  
  const urgency = record.data?.urgency;
  return targets[urgency] || targets.default || null;
}
```

---

## Task 7: Export Index Updates

### 7.1 Create Index Files

**File:** `src/context/index.ts`

```typescript
export * from './RequestContext';
export * from './ContextStorage';
export * from './TestContext';
```

**File:** `src/cache/index.ts`

```typescript
export * from './ManifestCache';
export * from './InMemoryManifestCache';
export * from './CachedManifestLoader';
```

**File:** `src/worker/index.ts`

```typescript
export * from './types';
export * from './ScheduledActionRepository';
export * from './ScheduledActionWorker';
```

**File:** `src/errors/index.ts`

```typescript
export * from './ConcurrencyError';
```

---

## Task 8: REST API Setup

Set up Express with middleware for context, error handling, and authentication stub.

### 8.1 Create API Types

**File:** `src/api/types.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { RequestContext } from '../context/RequestContext';

export interface AuthenticatedRequest extends Request {
  ctx: RequestContext;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function parsePagination(query: any): PaginationParams {
  return {
    page: Math.max(1, parseInt(query.page) || 1),
    pageSize: Math.min(100, Math.max(1, parseInt(query.pageSize) || 20)),
    sortBy: query.sortBy,
    sortOrder: query.sortOrder === 'asc' ? 'asc' : 'desc'
  };
}
```

### 8.2 Create Error Handler Middleware

**File:** `src/api/middleware/errorHandler.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { ConcurrencyError, RecordNotFoundError } from '../../errors/ConcurrencyError';
import { ApiResponse } from '../types';

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ForbiddenError extends Error {
  constructor(message: string = 'Access denied') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error('API Error:', err);

  const response: ApiResponse<never> = {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  };

  let status = 500;

  if (err instanceof ValidationError) {
    status = 400;
    response.error = {
      code: 'VALIDATION_ERROR',
      message: err.message,
      details: { field: err.field, ...err.details }
    };
  } else if (err instanceof RecordNotFoundError) {
    status = 404;
    response.error = {
      code: 'NOT_FOUND',
      message: err.message,
      details: { recordId: err.recordId, entity: err.entity }
    };
  } else if (err instanceof ConcurrencyError) {
    status = 409;
    response.error = {
      code: 'CONFLICT',
      message: err.message,
      details: {
        recordId: err.recordId,
        expectedVersion: err.expectedVersion,
        actualVersion: err.actualVersion
      }
    };
  } else if (err instanceof ForbiddenError) {
    status = 403;
    response.error = {
      code: 'FORBIDDEN',
      message: err.message
    };
  } else if (err instanceof UnauthorizedError) {
    status = 401;
    response.error = {
      code: 'UNAUTHORIZED',
      message: err.message
    };
  }

  res.status(status).json(response);
}
```

### 8.3 Create Auth Middleware (Stub)

**File:** `src/api/middleware/auth.ts`

```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { UnauthorizedError } from './errorHandler';
import { createRequestContext, TenantContext, UserContext } from '../../context/RequestContext';
import { runWithContext } from '../../context/ContextStorage';

// For development/testing - accepts x-tenant-id and x-user-id headers
// In production, replace with JWT validation
async function extractTokenPayload(req: AuthenticatedRequest) {
  const tenantId = req.headers['x-tenant-id'] as string;
  const userId = req.headers['x-user-id'] as string;

  if (!tenantId || !userId) {
    throw new UnauthorizedError('Missing authentication headers');
  }

  return {
    tenantId,
    userId,
    email: req.headers['x-user-email'] as string || `${userId}@example.com`,
    name: req.headers['x-user-name'] as string || 'Test User',
    roles: (req.headers['x-user-roles'] as string || 'user').split(','),
    jurisdictions: (req.headers['x-user-jurisdictions'] as string || '*').split(',')
  };
}

// Stub tenant loader - replace with DB lookup
async function loadTenant(tenantId: string): Promise<TenantContext> {
  return {
    id: tenantId,
    schema: `tenant_${tenantId}`,
    name: 'Test Tenant',
    settings: {
      timezone: 'America/Chicago',
      dateFormat: 'MM/DD/YYYY',
      traceLevel: 'full',
      traceSamplingRate: 1.0
    }
  };
}

export function authMiddleware() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const token = await extractTokenPayload(req);
      const tenant = await loadTenant(token.tenantId);

      const user: UserContext = {
        id: token.userId,
        email: token.email,
        name: token.name,
        roles: token.roles,
        jurisdictions: token.jurisdictions
      };

      req.ctx = createRequestContext(tenant, user);
      next();
    } catch (error) {
      next(error);
    }
  };
}

// Wrapper to run route handler within context
export function withContext(
  handler: (req: AuthenticatedRequest, res: Response) => Promise<void>
) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await runWithContext(req.ctx, () => handler(req, res));
    } catch (error) {
      next(error);
    }
  };
}
```

### 8.4 Create Express App

**File:** `src/api/app.ts`

```typescript
import express, { Express } from 'express';
import cors from 'cors';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { createRecordRoutes } from './routes/records';
import { createManifestRoutes } from './routes/manifests';
import { createTraceRoutes } from './routes/traces';
import { AppContainer } from '../container';

export function createApp(container: AppContainer): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check (no auth)
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Auth middleware for all /api routes
  app.use('/api', authMiddleware());

  // Routes
  app.use('/api/records', createRecordRoutes(container));
  app.use('/api/manifests', createManifestRoutes(container));
  app.use('/api/traces', createTraceRoutes(container));

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}
```

---

## Task 9: Record API Endpoints

CRUD operations for records with capability evaluation.

### 9.1 Create Record Routes

**File:** `src/api/routes/records.ts`

```typescript
import { Router } from 'express';
import { AuthenticatedRequest, ApiResponse, parsePagination } from '../types';
import { withContext } from '../middleware/auth';
import { ValidationError } from '../middleware/errorHandler';
import { AppContainer } from '../../container';
import { RecordData } from '../../record/types';

export function createRecordRoutes(container: AppContainer): Router {
  const router = Router();
  const { recordRepo, manifestLoader, evaluator } = container;

  // GET /api/records/:entity - List records
  router.get('/:entity', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity } = req.params;
    const pagination = parsePagination(req.query);

    const manifest = await manifestLoader.load(entity);
    if (!manifest) {
      throw new ValidationError(`Unknown entity: ${entity}`);
    }

    const { records, total } = await recordRepo.findMany(entity, pagination);

    const response: ApiResponse<RecordData[]> = {
      data: records,
      meta: { page: pagination.page, pageSize: pagination.pageSize, total }
    };
    res.json(response);
  }));

  // GET /api/records/:entity/:id - Get single record
  router.get('/:entity/:id', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity, id } = req.params;
    const record = await recordRepo.findById(entity, id);
    
    const response: ApiResponse<RecordData> = { data: record };
    res.json(response);
  }));

  // POST /api/records/:entity - Create record
  router.post('/:entity', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity } = req.params;
    const manifest = await manifestLoader.load(entity);
    
    const record = await recordRepo.create(entity, req.body);
    const evalResult = await evaluator.evaluate(manifest, record, 'create');

    // Schedule timer actions
    if (evalResult.scheduledActions?.length) {
      for (const action of evalResult.scheduledActions) {
        await container.actionRepo.schedule({
          tenant_id: req.ctx.tenant.id,
          record_id: record.id,
          entity_name: entity,
          capability: action.capability,
          action_type: action.actionType,
          scheduled_for: action.scheduledFor,
          parameters: action.parameters
        });
      }
    }

    const response: ApiResponse<RecordData> = { data: record };
    res.status(201).json(response);
  }));

  // PUT /api/records/:entity/:id - Update record
  router.put('/:entity/:id', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity, id } = req.params;
    const { _version, ...changes } = req.body;

    const record = await recordRepo.update(entity, id, changes, {
      expectedVersion: _version
    });

    const response: ApiResponse<RecordData> = { data: record };
    res.json(response);
  }));

  // PATCH /api/records/:entity/:id/state - State transition
  router.patch('/:entity/:id/state', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity, id } = req.params;
    const { state: newState, _version } = req.body;

    const manifest = await manifestLoader.load(entity);
    const currentRecord = await recordRepo.findById(entity, id);
    const currentState = currentRecord.sys_state;

    // Validate transition
    const transition = manifest.lifecycle.transitions.find(
      t => t.from === currentState && t.to === newState
    );
    if (!transition) {
      throw new ValidationError(`Invalid transition: ${currentState} → ${newState}`);
    }

    // Check capability blocks (approval, etc.)
    const evalResult = await evaluator.evaluate(manifest, currentRecord, 'state_transition', { targetState: newState });
    if (evalResult.blocked) {
      throw new ValidationError(evalResult.blockedReason || 'Transition blocked');
    }

    const record = await recordRepo.updateState(entity, id, newState, { expectedVersion: _version });
    await container.actionRepo.cancelForStateChange(id, currentState, newState);

    const response: ApiResponse<RecordData> = { data: record };
    res.json(response);
  }));

  // DELETE /api/records/:entity/:id
  router.delete('/:entity/:id', withContext(async (req: AuthenticatedRequest, res) => {
    const { entity, id } = req.params;
    await recordRepo.delete(entity, id);
    await container.actionRepo.cancelAll(id);
    res.status(204).send();
  }));

  return router;
}
```

### 9.2 Add findMany and delete to RecordRepository

**Update:** `src/record/RecordRepository.ts` — add these methods:

```typescript
async findMany(entity: string, options: PaginationParams): Promise<{ records: RecordData[]; total: number }> {
  const tableName = this.getTableName(entity);
  const { page = 1, pageSize = 20, sortBy = 'sys_created_at', sortOrder = 'desc' } = options;
  const offset = (page - 1) * pageSize;

  const countResult = await this.db.query<{ count: string }>(`SELECT COUNT(*) as count FROM ${tableName}`);
  const records = await this.db.query<RecordData>(
    `SELECT * FROM ${tableName} ORDER BY ${sortBy} ${sortOrder} LIMIT $1 OFFSET $2`,
    [pageSize, offset]
  );

  return { records, total: parseInt(countResult[0].count, 10) };
}

async delete(entity: string, id: string): Promise<void> {
  const tableName = this.getTableName(entity);
  const result = await this.db.execute(`DELETE FROM ${tableName} WHERE id = $1`, [id]);
  if (result === 0) throw new RecordNotFoundError(id, entity);
}
```

---

## Task 10: Manifest & Trace Routes + Server

### 10.1 Create Manifest Routes

**File:** `src/api/routes/manifests.ts`

```typescript
import { Router } from 'express';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { withContext } from '../middleware/auth';
import { AppContainer } from '../../container';

export function createManifestRoutes(container: AppContainer): Router {
  const router = Router();

  // GET /api/manifests/:entity
  router.get('/:entity', withContext(async (req: AuthenticatedRequest, res) => {
    const manifest = await container.manifestLoader.load(req.params.entity);
    res.json({ data: manifest });
  }));

  return router;
}
```

### 10.2 Create Trace Routes

**File:** `src/api/routes/traces.ts`

```typescript
import { Router } from 'express';
import { AuthenticatedRequest, ApiResponse, parsePagination } from '../types';
import { withContext } from '../middleware/auth';
import { AppContainer } from '../../container';

export function createTraceRoutes(container: AppContainer): Router {
  const router = Router();

  // GET /api/traces/:recordId
  router.get('/:recordId', withContext(async (req: AuthenticatedRequest, res) => {
    const { recordId } = req.params;
    const pagination = parsePagination(req.query);

    const traces = await container.db.query(
      `SELECT * FROM _trace WHERE record_id = $1 ORDER BY timestamp DESC LIMIT $2 OFFSET $3`,
      [recordId, pagination.pageSize, (pagination.page - 1) * pagination.pageSize]
    );

    res.json({ data: traces });
  }));

  return router;
}
```

### 10.3 Create Server Entry Point

**File:** `src/server.ts`

```typescript
import { createContainer } from './container';
import { createApp } from './api/app';

async function main() {
  const databaseUrl = process.env.DATABASE_URL || 'postgresql://localhost:5432/cohesive';
  const port = parseInt(process.env.PORT || '3000', 10);

  const container = await createContainer({ databaseUrl });
  const app = createApp(container);

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  process.on('SIGTERM', async () => {
    await container.shutdown();
    process.exit(0);
  });

  if (process.env.ENABLE_WORKER === 'true') {
    container.createWorker().start();
  }
}

main().catch(console.error);
```

### 10.4 Add npm dependencies

```bash
npm install express cors
npm install -D @types/express @types/cors supertest @types/supertest
```

---

## Success Criteria

### Tests Pass
- [ ] All 165 existing tests still pass
- [ ] Context tests pass (5+ tests)
- [ ] Cache tests pass (8+ tests)
- [ ] Concurrency tests pass (5+ tests)
- [ ] Worker tests pass (5+ tests)
- [ ] API tests pass (10+ tests)

### Functionality Works
- [ ] Request context flows through operations
- [ ] Manifest cache reduces DB queries (verify with stats)
- [ ] Optimistic locking prevents lost updates
- [ ] Worker processes scheduled actions
- [ ] Worker handles failures with retry
- [ ] API endpoints respond correctly
- [ ] API returns proper error codes (400, 401, 404, 409)
- [ ] State transitions validate against manifest

### Integration
- [ ] Capability evaluator schedules timer actions
- [ ] Scheduled actions are cancelled when records change state
- [ ] Cache invalidates on manifest changes

---

## File Summary

### New Files

| Path | Purpose |
|------|---------|
| `src/context/RequestContext.ts` | Context types |
| `src/context/ContextStorage.ts` | AsyncLocalStorage wrapper |
| `src/context/TestContext.ts` | Test helpers |
| `src/cache/ManifestCache.ts` | Cache interface |
| `src/cache/InMemoryManifestCache.ts` | LRU cache implementation |
| `src/cache/CachedManifestLoader.ts` | Caching manifest loader |
| `src/db/TenantAwareDb.ts` | Tenant-aware database layer |
| `src/errors/ConcurrencyError.ts` | Error types |
| `src/record/RecordRepository.ts` | Record CRUD with locking |
| `src/worker/types.ts` | Worker types |
| `src/worker/ScheduledActionRepository.ts` | Action persistence |
| `src/worker/ScheduledActionWorker.ts` | Background worker |
| `src/container.ts` | Dependency injection |
| `src/api/types.ts` | API types and helpers |
| `src/api/app.ts` | Express app setup |
| `src/api/middleware/auth.ts` | Auth middleware (stub) |
| `src/api/middleware/errorHandler.ts` | Error handling |
| `src/api/routes/records.ts` | Record CRUD endpoints |
| `src/api/routes/manifests.ts` | Manifest endpoints |
| `src/api/routes/traces.ts` | Trace endpoints |
| `src/server.ts` | Server entry point |
| `migrations/002_production_foundations.sql` | DB schema |

### Updated Files

| Path | Changes |
|------|---------|
| `src/capabilities/CapabilityEvaluator.ts` | Add `scheduleTimerActions` method |
| `src/record/types.ts` | Add `sys_version` field |

---

## Recommended Order

1. **Task 1:** Request Context (foundation for everything)
2. **Task 5:** Database Schema (need tables before repos)
3. **Task 3:** Optimistic Locking + Record Repository
4. **Task 2:** Manifest Cache
5. **Task 4:** Background Worker
6. **Task 6:** Integration (container)
7. **Task 7:** Exports
8. **Task 8:** API Setup (Express, middleware)
9. **Task 9:** Record API Endpoints
10. **Task 10:** Manifest/Trace Routes + Server

Run tests after each task to catch issues early.

---

*Phase 2B Handoff - Created January 21, 2025*
