/**
 * Application Container
 *
 * Dependency injection container for the application.
 */

import type { Pool } from 'pg';
import { TenantAwareDb } from './infrastructure/db/TenantAwareDb.js';
import { InMemoryManifestCache } from './infrastructure/cache/InMemoryManifestCache.js';
import { CachedManifestLoader, ManifestLoader } from './infrastructure/cache/CachedManifestLoader.js';
import { RecordRepository } from './infrastructure/record/RecordRepository.js';
import { ScheduledActionRepository } from './infrastructure/worker/ScheduledActionRepository.js';
import {
  ScheduledActionWorker,
  WorkerDependencies,
} from './infrastructure/worker/ScheduledActionWorker.js';
import type { TenantContext } from './core/context/RequestContext.js';
import type { EntityManifest } from './core/schema/manifest.js';

/**
 * Application container with all dependencies.
 */
export interface AppContainer {
  pool: Pool;
  db: TenantAwareDb;
  manifestCache: InMemoryManifestCache;
  manifestLoader: CachedManifestLoader;
  recordRepo: RecordRepository;
  actionRepo: ScheduledActionRepository;

  /** Create a new background worker instance */
  createWorker(): ScheduledActionWorker;

  /** Gracefully shutdown all resources */
  shutdown(): Promise<void>;
}

/**
 * Configuration for creating the container.
 */
export interface ContainerConfig {
  /** PostgreSQL connection pool */
  pool: Pool;

  /** Maximum number of cached manifests */
  cacheMaxSize?: number;

  /** Cache TTL in milliseconds */
  cacheTtlMs?: number;

  /** Custom manifest loader (for testing) */
  manifestLoader?: ManifestLoader;

  /** Custom tenant loader (for testing) */
  tenantLoader?: (tenantId: string) => Promise<TenantContext>;
}

/**
 * Create the application container.
 */
export function createContainer(config: ContainerConfig): AppContainer {
  const { pool } = config;

  // Create database wrapper
  const db = new TenantAwareDb(pool);

  // Create manifest cache
  const manifestCache = new InMemoryManifestCache({
    maxSize: config.cacheMaxSize || 100,
    ttlMs: config.cacheTtlMs || 60 * 60 * 1000,
  });

  // Create manifest loader (use provided or default)
  const baseLoader = config.manifestLoader || createDefaultManifestLoader(db);
  const manifestLoader = new CachedManifestLoader(manifestCache, baseLoader);

  // Create repositories
  // Pass manifestLoader to RecordRepository for schema validation
  const recordRepo = new RecordRepository(db, manifestLoader);
  const actionRepo = new ScheduledActionRepository(pool);

  // Tenant loader
  const tenantLoader =
    config.tenantLoader || createDefaultTenantLoader(pool);

  // Worker factory
  const createWorker = (): ScheduledActionWorker => {
    const deps: WorkerDependencies = {
      actionRepo,
      manifestLoader,
      recordLoader: async (entityName, recordId) =>
        recordRepo.findById(entityName, recordId),
      tenantLoader,
    };
    return new ScheduledActionWorker(deps);
  };

  return {
    pool,
    db,
    manifestCache,
    manifestLoader,
    recordRepo,
    actionRepo,
    createWorker,
    shutdown: async () => {
      await pool.end();
    },
  };
}

/**
 * Create default manifest loader that loads from database.
 */
function createDefaultManifestLoader(db: TenantAwareDb): ManifestLoader {
  return {
    async load(entityName: string): Promise<EntityManifest> {
      const rows = await db.query<{ manifest: EntityManifest }>(
        `SELECT manifest FROM manifests
         WHERE entity_name = $1 AND is_active = true
         ORDER BY created_at DESC
         LIMIT 1`,
        [entityName]
      );

      if (rows.length === 0) {
        throw new Error(`Manifest not found for entity: ${entityName}`);
      }

      return rows[0].manifest;
    },

    async exists(entityName: string): Promise<boolean> {
      const rows = await db.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM manifests
         WHERE entity_name = $1 AND is_active = true`,
        [entityName]
      );
      return parseInt(rows[0].count, 10) > 0;
    },
  };
}

/**
 * Create default tenant loader that loads from database.
 */
function createDefaultTenantLoader(
  pool: Pool
): (tenantId: string) => Promise<TenantContext> {
  return async (tenantId: string): Promise<TenantContext> => {
    const result = await pool.query<{
      id: string;
      schema_name: string;
      name: string;
      settings: TenantContext['settings'];
    }>('SELECT * FROM _tenant WHERE id = $1', [tenantId]);

    if (!result.rows[0]) {
      throw new Error(`Tenant ${tenantId} not found`);
    }

    const tenant = result.rows[0];
    return {
      id: tenant.id,
      schema: tenant.schema_name,
      name: tenant.name,
      settings: tenant.settings,
    };
  };
}
