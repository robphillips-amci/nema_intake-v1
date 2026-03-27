/**
 * In-Memory Manifest Cache
 *
 * LRU cache with TTL for compiled manifests.
 */

import { createHash } from 'crypto';
import type { ManifestCache, CompiledManifest, CacheStats } from './ManifestCache.js';
import type { EntityManifest } from '../../core/schema/manifest.js';

interface CacheEntry {
  manifest: CompiledManifest;
  accessedAt: Date;
  /** Monotonic counter for LRU ordering (handles same-millisecond operations) */
  accessOrder: number;
}

export interface InMemoryCacheOptions {
  /** Maximum number of manifests to cache. Default: 100 */
  maxSize?: number;
  /** Time-to-live in milliseconds. Default: 1 hour */
  ttlMs?: number;
}

/**
 * LRU cache for manifests with TTL expiration.
 */
export class InMemoryManifestCache implements ManifestCache {
  private cache: Map<string, CacheEntry> = new Map();
  private hits = 0;
  private misses = 0;
  private maxSize: number;
  private ttlMs: number;
  /** Monotonic counter for LRU ordering */
  private accessCounter = 0;

  constructor(options: InMemoryCacheOptions = {}) {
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

    // Update access time and order (for LRU)
    entry.accessedAt = new Date();
    entry.accessOrder = ++this.accessCounter;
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
      accessedAt: new Date(),
      accessOrder: ++this.accessCounter,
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
      hitRate: total > 0 ? this.hits / total : 0,
    };
  }

  /**
   * Reset statistics (useful for testing).
   */
  resetStats(): void {
    this.hits = 0;
    this.misses = 0;
  }

  private makeKey(entityName: string): string {
    return entityName.toLowerCase();
  }

  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestOrder = Infinity;

    for (const [key, entry] of this.cache) {
      if (entry.accessOrder < oldestOrder) {
        oldestOrder = entry.accessOrder;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }
}

/**
 * Create a hash of a manifest for change detection.
 */
export function hashManifest(manifest: EntityManifest): string {
  const content = JSON.stringify(manifest);
  return createHash('sha256').update(content).digest('hex').substring(0, 16);
}

/**
 * Create a CompiledManifest from an EntityManifest.
 */
export function compileManifest(manifest: EntityManifest): CompiledManifest {
  return {
    manifest,
    compiledAt: new Date(),
    version: manifest.version || '1.0.0',
    hash: hashManifest(manifest),
  };
}
