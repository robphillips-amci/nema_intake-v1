/**
 * Manifest Cache Interface
 *
 * Defines the contract for caching compiled manifests.
 */

import type { EntityManifest } from '../../core/schema/manifest.js';

/**
 * A compiled manifest with metadata.
 */
export interface CompiledManifest {
  manifest: EntityManifest;
  compiledAt: Date;
  version: string;
  hash: string;
}

/**
 * Cache statistics for monitoring.
 */
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}

/**
 * Interface for manifest caching implementations.
 */
export interface ManifestCache {
  /**
   * Get a cached manifest by entity name.
   */
  get(entityName: string): Promise<CompiledManifest | null>;

  /**
   * Store a manifest in the cache.
   */
  set(entityName: string, manifest: CompiledManifest): Promise<void>;

  /**
   * Remove a specific manifest from the cache.
   */
  invalidate(entityName: string): Promise<void>;

  /**
   * Clear all cached manifests.
   */
  invalidateAll(): Promise<void>;

  /**
   * Get cache statistics.
   */
  stats(): CacheStats;
}
