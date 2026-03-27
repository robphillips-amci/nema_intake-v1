/**
 * Cached Manifest Loader
 *
 * Wraps a manifest loader with caching.
 */

import type { ManifestCache, CompiledManifest } from './ManifestCache.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { hashManifest } from './InMemoryManifestCache.js';

/**
 * Interface for loading manifests from storage.
 */
export interface ManifestLoader {
  load(entityName: string): Promise<EntityManifest>;
  exists(entityName: string): Promise<boolean>;
  listAll?(): Promise<EntityManifest[]>;
  register?(manifest: EntityManifest): Promise<void>;
  unregister?(entityName: string): Promise<void>;
}

/**
 * Manifest loader that caches results.
 */
export class CachedManifestLoader {
  constructor(
    private cache: ManifestCache,
    private loader: ManifestLoader
  ) {}

  /**
   * Load a manifest, using cache if available.
   */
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
      hash: hashManifest(manifest),
    };
    await this.cache.set(entityName, compiled);

    return manifest;
  }

  /**
   * Check if a manifest exists.
   */
  async exists(entityName: string): Promise<boolean> {
    // Check cache first
    const cached = await this.cache.get(entityName);
    if (cached) {
      return true;
    }

    return this.loader.exists(entityName);
  }

  /**
   * Force reload a manifest, bypassing cache.
   */
  async reload(entityName: string): Promise<EntityManifest> {
    await this.cache.invalidate(entityName);
    return this.load(entityName);
  }

  /**
   * Invalidate a cached manifest.
   */
  async invalidate(entityName: string): Promise<void> {
    await this.cache.invalidate(entityName);
  }

  /**
   * Clear all cached manifests.
   */
  async invalidateAll(): Promise<void> {
    await this.cache.invalidateAll();
  }

  /**
   * Get cache statistics.
   */
  getStats() {
    return this.cache.stats();
  }

  /**
   * Register a new manifest (for dynamic entity creation).
   */
  async register(manifest: EntityManifest): Promise<void> {
    if (this.loader.register) {
      await this.loader.register(manifest);
    }
    // Also cache it immediately
    const compiled: CompiledManifest = {
      manifest,
      compiledAt: new Date(),
      version: manifest.version || '1.0.0',
      hash: hashManifest(manifest),
    };
    await this.cache.set(manifest.entity, compiled);
  }

  /**
   * Unregister a manifest (for rollback).
   */
  async unregister(entityName: string): Promise<void> {
    if (this.loader.unregister) {
      await this.loader.unregister(entityName);
    }
    await this.cache.invalidate(entityName);
  }

  /**
   * List all available manifests.
   */
  async listAll(): Promise<EntityManifest[]> {
    if (this.loader.listAll) {
      return this.loader.listAll();
    }
    return [];
  }
}
