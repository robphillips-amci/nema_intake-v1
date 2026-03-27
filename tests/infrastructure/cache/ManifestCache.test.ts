import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  InMemoryManifestCache,
  hashManifest,
  compileManifest,
} from '../../../src/infrastructure/cache/InMemoryManifestCache.js';
import { CachedManifestLoader, ManifestLoader } from '../../../src/infrastructure/cache/CachedManifestLoader.js';
import type { CompiledManifest } from '../../../src/infrastructure/cache/ManifestCache.js';
import type { EntityManifest } from '../../../src/infrastructure/schema/manifest.js';

describe('InMemoryManifestCache', () => {
  let cache: InMemoryManifestCache;

  const createTestManifest = (entity: string): CompiledManifest => ({
    manifest: {
      entity,
      namespace: 'test',
      version: '1.0.0',
      fields: [],
      capabilities: [],
    } as EntityManifest,
    compiledAt: new Date(),
    version: '1.0.0',
    hash: 'test-hash-' + entity,
  });

  beforeEach(() => {
    cache = new InMemoryManifestCache({ maxSize: 3, ttlMs: 1000 });
  });

  describe('get/set', () => {
    it('returns null for missing entries', async () => {
      const result = await cache.get('NonExistent');
      expect(result).toBeNull();
    });

    it('stores and retrieves manifests', async () => {
      const manifest = createTestManifest('TestEntity');
      await cache.set('TestEntity', manifest);

      const result = await cache.get('TestEntity');
      expect(result).not.toBeNull();
      expect(result!.manifest.entity).toBe('TestEntity');
    });

    it('is case-insensitive', async () => {
      const manifest = createTestManifest('TestEntity');
      await cache.set('TestEntity', manifest);

      const result = await cache.get('testentity');
      expect(result).not.toBeNull();
    });

    it('overwrites existing entries', async () => {
      const manifest1 = createTestManifest('TestEntity');
      manifest1.version = '1.0.0';
      await cache.set('TestEntity', manifest1);

      const manifest2 = createTestManifest('TestEntity');
      manifest2.version = '2.0.0';
      await cache.set('TestEntity', manifest2);

      const result = await cache.get('TestEntity');
      expect(result!.version).toBe('2.0.0');
    });
  });

  describe('invalidate', () => {
    it('removes specific entries', async () => {
      const manifest = createTestManifest('TestEntity');
      await cache.set('TestEntity', manifest);

      await cache.invalidate('TestEntity');

      const result = await cache.get('TestEntity');
      expect(result).toBeNull();
    });

    it('does not affect other entries', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.set('Entity2', createTestManifest('Entity2'));

      await cache.invalidate('Entity1');

      expect(await cache.get('Entity1')).toBeNull();
      expect(await cache.get('Entity2')).not.toBeNull();
    });
  });

  describe('invalidateAll', () => {
    it('removes all entries', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.set('Entity2', createTestManifest('Entity2'));

      await cache.invalidateAll();

      expect(await cache.get('Entity1')).toBeNull();
      expect(await cache.get('Entity2')).toBeNull();
    });
  });

  describe('LRU eviction', () => {
    it('evicts oldest entry when at capacity', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.set('Entity2', createTestManifest('Entity2'));
      await cache.set('Entity3', createTestManifest('Entity3'));

      // Access Entity1 to make it more recent
      await cache.get('Entity1');

      // Add Entity4, should evict Entity2 (oldest accessed)
      await cache.set('Entity4', createTestManifest('Entity4'));

      expect(await cache.get('Entity1')).not.toBeNull();
      expect(await cache.get('Entity2')).toBeNull(); // Evicted
      expect(await cache.get('Entity3')).not.toBeNull();
      expect(await cache.get('Entity4')).not.toBeNull();
    });

    it('does not evict when updating existing entry', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.set('Entity2', createTestManifest('Entity2'));
      await cache.set('Entity3', createTestManifest('Entity3'));

      // Update Entity1 - should not trigger eviction
      await cache.set('Entity1', createTestManifest('Entity1'));

      expect(await cache.get('Entity1')).not.toBeNull();
      expect(await cache.get('Entity2')).not.toBeNull();
      expect(await cache.get('Entity3')).not.toBeNull();
    });
  });

  describe('TTL expiration', () => {
    it('expires entries after TTL', async () => {
      cache = new InMemoryManifestCache({ maxSize: 10, ttlMs: 50 });

      await cache.set('TestEntity', createTestManifest('TestEntity'));

      // Immediately available
      expect(await cache.get('TestEntity')).not.toBeNull();

      // Wait for TTL
      await new Promise((resolve) => setTimeout(resolve, 60));

      // Should be expired
      expect(await cache.get('TestEntity')).toBeNull();
    });

    it('refreshes TTL on access', async () => {
      cache = new InMemoryManifestCache({ maxSize: 10, ttlMs: 100 });

      await cache.set('TestEntity', createTestManifest('TestEntity'));

      // Access at 50ms
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(await cache.get('TestEntity')).not.toBeNull();

      // Access at 100ms (would have expired, but we accessed at 50ms)
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(await cache.get('TestEntity')).not.toBeNull();
    });
  });

  describe('stats', () => {
    it('tracks cache hits', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));

      await cache.get('Entity1'); // Hit
      await cache.get('Entity1'); // Hit

      const stats = cache.stats();
      expect(stats.hits).toBe(2);
    });

    it('tracks cache misses', async () => {
      await cache.get('Entity1'); // Miss
      await cache.get('Entity2'); // Miss

      const stats = cache.stats();
      expect(stats.misses).toBe(2);
    });

    it('calculates hit rate', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));

      await cache.get('Entity1'); // Hit
      await cache.get('Entity1'); // Hit
      await cache.get('Entity2'); // Miss

      const stats = cache.stats();
      expect(stats.hitRate).toBeCloseTo(0.67, 1);
    });

    it('tracks size', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.set('Entity2', createTestManifest('Entity2'));

      const stats = cache.stats();
      expect(stats.size).toBe(2);
    });

    it('returns 0 hit rate when no requests', () => {
      const stats = cache.stats();
      expect(stats.hitRate).toBe(0);
    });
  });

  describe('resetStats', () => {
    it('resets all counters', async () => {
      await cache.set('Entity1', createTestManifest('Entity1'));
      await cache.get('Entity1'); // Hit
      await cache.get('Entity2'); // Miss

      cache.resetStats();

      const stats = cache.stats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.hitRate).toBe(0);
      // Size is not affected
      expect(stats.size).toBe(1);
    });
  });
});

describe('hashManifest', () => {
  it('produces consistent hashes', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const hash1 = hashManifest(manifest);
    const hash2 = hashManifest(manifest);
    expect(hash1).toBe(hash2);
  });

  it('produces different hashes for different manifests', () => {
    const manifest1 = {
      entity: 'Test1',
      namespace: 'test',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const manifest2 = {
      entity: 'Test2',
      namespace: 'test',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const hash1 = hashManifest(manifest1);
    const hash2 = hashManifest(manifest2);
    expect(hash1).not.toBe(hash2);
  });

  it('produces 16-character hashes', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const hash = hashManifest(manifest);
    expect(hash).toHaveLength(16);
  });
});

describe('compileManifest', () => {
  it('creates compiled manifest with metadata', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      version: '2.0.0',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const compiled = compileManifest(manifest);

    expect(compiled.manifest).toBe(manifest);
    expect(compiled.version).toBe('2.0.0');
    expect(compiled.compiledAt).toBeInstanceOf(Date);
    expect(compiled.hash).toHaveLength(16);
  });

  it('uses default version if not specified', () => {
    const manifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [],
      capabilities: [],
    } as EntityManifest;

    const compiled = compileManifest(manifest);
    expect(compiled.version).toBe('1.0.0');
  });
});

describe('CachedManifestLoader', () => {
  let cache: InMemoryManifestCache;
  let mockLoader: ManifestLoader;
  let cachedLoader: CachedManifestLoader;

  const testManifest: EntityManifest = {
    entity: 'TestEntity',
    namespace: 'test',
    version: '1.0.0',
    fields: [],
    capabilities: [],
  };

  beforeEach(() => {
    cache = new InMemoryManifestCache();
    mockLoader = {
      load: vi.fn().mockResolvedValue(testManifest),
      exists: vi.fn().mockResolvedValue(true),
    };
    cachedLoader = new CachedManifestLoader(cache, mockLoader);
  });

  describe('load', () => {
    it('loads from source on cache miss', async () => {
      const result = await cachedLoader.load('TestEntity');

      expect(mockLoader.load).toHaveBeenCalledWith('TestEntity');
      expect(result.entity).toBe('TestEntity');
    });

    it('returns cached manifest on cache hit', async () => {
      // First load - from source
      await cachedLoader.load('TestEntity');

      // Second load - from cache
      const result = await cachedLoader.load('TestEntity');

      expect(mockLoader.load).toHaveBeenCalledTimes(1);
      expect(result.entity).toBe('TestEntity');
    });

    it('caches loaded manifests', async () => {
      await cachedLoader.load('TestEntity');

      const cached = await cache.get('TestEntity');
      expect(cached).not.toBeNull();
      expect(cached!.manifest.entity).toBe('TestEntity');
    });
  });

  describe('exists', () => {
    it('returns true for cached manifests', async () => {
      await cachedLoader.load('TestEntity'); // Populate cache

      const exists = await cachedLoader.exists('TestEntity');

      expect(exists).toBe(true);
      expect(mockLoader.exists).not.toHaveBeenCalled();
    });

    it('checks loader for uncached manifests', async () => {
      const exists = await cachedLoader.exists('TestEntity');

      expect(exists).toBe(true);
      expect(mockLoader.exists).toHaveBeenCalledWith('TestEntity');
    });
  });

  describe('reload', () => {
    it('bypasses cache and reloads from source', async () => {
      // First load
      await cachedLoader.load('TestEntity');

      // Reload
      await cachedLoader.reload('TestEntity');

      expect(mockLoader.load).toHaveBeenCalledTimes(2);
    });

    it('updates cache with fresh data', async () => {
      // First load
      await cachedLoader.load('TestEntity');

      // Update mock to return different version
      const updatedManifest = { ...testManifest, version: '2.0.0' };
      vi.mocked(mockLoader.load).mockResolvedValue(updatedManifest);

      // Reload
      await cachedLoader.reload('TestEntity');

      const cached = await cache.get('TestEntity');
      expect(cached!.manifest.version).toBe('2.0.0');
    });
  });

  describe('invalidate', () => {
    it('removes manifest from cache', async () => {
      await cachedLoader.load('TestEntity');
      await cachedLoader.invalidate('TestEntity');

      const cached = await cache.get('TestEntity');
      expect(cached).toBeNull();
    });
  });

  describe('invalidateAll', () => {
    it('clears all cached manifests', async () => {
      vi.mocked(mockLoader.load)
        .mockResolvedValueOnce({ ...testManifest, entity: 'Entity1' })
        .mockResolvedValueOnce({ ...testManifest, entity: 'Entity2' });

      await cachedLoader.load('Entity1');
      await cachedLoader.load('Entity2');

      await cachedLoader.invalidateAll();

      expect(await cache.get('Entity1')).toBeNull();
      expect(await cache.get('Entity2')).toBeNull();
    });
  });

  describe('getStats', () => {
    it('returns cache statistics', async () => {
      await cachedLoader.load('TestEntity'); // Miss
      await cachedLoader.load('TestEntity'); // Hit

      const stats = cachedLoader.getStats();
      expect(stats.hits).toBe(1);
      expect(stats.misses).toBe(1);
    });
  });
});
