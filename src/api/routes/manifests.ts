import { Router, type Request, type Response, type NextFunction } from 'express';
import { loadManifestFromObject, loadManifestFromFile, loadAllManifests } from '../../core/engine/manifest-loader.js';
import { createApiError, isDatabaseEnabled } from '../server.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import * as manifestDb from '../../infrastructure/storage/manifests.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = Router();

// Path to manifests directory
const MANIFESTS_DIR = path.resolve(__dirname, '../../../manifests');

// In-memory manifest store (used when database is not configured)
const manifestStore = new Map<string, { id: string; manifest: EntityManifest; createdAt: Date }>();

function getManifestKey(namespace: string, entity: string): string {
  return `${namespace}:${entity}`;
}

function generateId(): string {
  return crypto.randomUUID();
}

// List all manifests
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    if (isDatabaseEnabled()) {
      const storedManifests = await manifestDb.listManifests();
      const manifests = storedManifests.map(({ id, manifest, createdAt }) => ({
        id,
        entity: manifest.entity,
        namespace: manifest.namespace,
        version: manifest.version,
        capabilityCount: manifest.capabilities.length,
        fieldCount: manifest.fields.length,
        createdAt,
      }));
      return res.json({ manifests, count: manifests.length });
    }

    // Filesystem fallback - load from manifests/ directory
    const results = loadAllManifests(MANIFESTS_DIR);
    const manifests = results
      .filter((r) => r.success && r.manifest)
      .map((r) => {
        const manifest = r.manifest!;
        const now = new Date().toISOString();
        return {
          id: `${manifest.namespace}:${manifest.entity}`,
          entity: {
            name: manifest.entity,
            namespace: manifest.namespace,
            description: manifest.description,
            fields: manifest.fields || [],
            capabilities: manifest.capabilities || []
          },
          created_at: now,
          updated_at: now,
          created_by: 'system'
        };
      });

    res.json({ manifests, count: manifests.length });
  } catch (error) {
    next(error);
  }
});

// Get manifest by namespace and entity
router.get('/:namespace/:entity', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const namespace = req.params.namespace as string;
    const entity = req.params.entity as string;

    if (isDatabaseEnabled()) {
      const stored = await manifestDb.getActiveManifest(entity, namespace);
      if (!stored) {
        return next(createApiError(`Manifest not found: ${namespace}:${entity}`, 404, 'NOT_FOUND'));
      }
      return res.json({
        id: stored.id,
        manifest: stored.manifest,
        createdAt: stored.createdAt,
      });
    }

    // In-memory fallback
    const key = getManifestKey(namespace, entity);
    const stored = manifestStore.get(key);

    if (!stored) {
      return next(createApiError(`Manifest not found: ${namespace}:${entity}`, 404, 'NOT_FOUND'));
    }

    res.json({
      id: stored.id,
      manifest: stored.manifest,
      createdAt: stored.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

// Create or update manifest
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = loadManifestFromObject(req.body);

    if (!result.success || !result.manifest) {
      return next(createApiError(
        `Invalid manifest: ${result.errors?.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      ));
    }

    const manifest = result.manifest;

    if (isDatabaseEnabled()) {
      const existing = await manifestDb.getActiveManifest(manifest.entity, manifest.namespace);
      let stored;
      if (existing) {
        stored = await manifestDb.updateManifest(manifest.entity, manifest.namespace, manifest);
      } else {
        stored = await manifestDb.createManifest(manifest);
      }
      return res.status(existing ? 200 : 201).json({
        id: stored.id,
        manifest: stored.manifest,
        createdAt: stored.createdAt,
        updated: !!existing,
      });
    }

    // In-memory fallback
    const key = getManifestKey(manifest.namespace, manifest.entity);
    const existing = manifestStore.get(key);

    const id = existing?.id || generateId();
    const createdAt = existing?.createdAt || new Date();

    manifestStore.set(key, { id, manifest, createdAt });

    res.status(existing ? 200 : 201).json({
      id,
      manifest,
      createdAt,
      updated: !!existing,
    });
  } catch (error) {
    next(error);
  }
});

// Load manifest from file (useful for development)
router.post('/load', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { path } = req.body;

    if (!path || typeof path !== 'string') {
      return next(createApiError('path is required', 400, 'VALIDATION_ERROR'));
    }

    const result = loadManifestFromFile(path);

    if (!result.success || !result.manifest) {
      return next(createApiError(
        `Failed to load manifest: ${result.errors?.join(', ')}`,
        400,
        'LOAD_ERROR'
      ));
    }

    const manifest = result.manifest;

    if (isDatabaseEnabled()) {
      const existing = await manifestDb.getActiveManifest(manifest.entity, manifest.namespace);
      let stored;
      if (existing) {
        stored = await manifestDb.updateManifest(manifest.entity, manifest.namespace, manifest);
      } else {
        stored = await manifestDb.createManifest(manifest);
      }
      return res.status(existing ? 200 : 201).json({
        id: stored.id,
        manifest: stored.manifest,
        createdAt: stored.createdAt,
        loaded: true,
      });
    }

    // In-memory fallback
    const key = getManifestKey(manifest.namespace, manifest.entity);
    const existing = manifestStore.get(key);

    const id = existing?.id || generateId();
    const createdAt = existing?.createdAt || new Date();

    manifestStore.set(key, { id, manifest, createdAt });

    res.status(existing ? 200 : 201).json({
      id,
      manifest,
      createdAt,
      loaded: true,
    });
  } catch (error) {
    next(error);
  }
});

// Delete manifest
router.delete('/:namespace/:entity', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const namespace = req.params.namespace as string;
    const entity = req.params.entity as string;

    if (isDatabaseEnabled()) {
      const existing = await manifestDb.getActiveManifest(entity, namespace);
      if (!existing) {
        return next(createApiError(`Manifest not found: ${namespace}:${entity}`, 404, 'NOT_FOUND'));
      }
      await manifestDb.deactivateManifest(existing.id);
      return res.status(204).send();
    }

    // In-memory fallback
    const key = getManifestKey(namespace, entity);

    if (!manifestStore.has(key)) {
      return next(createApiError(`Manifest not found: ${namespace}:${entity}`, 404, 'NOT_FOUND'));
    }

    manifestStore.delete(key);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Export for use in records routes
export async function getManifest(namespace: string, entity: string): Promise<EntityManifest | null> {
  if (isDatabaseEnabled()) {
    const stored = await manifestDb.getActiveManifest(entity, namespace);
    return stored?.manifest || null;
  }
  const stored = manifestStore.get(getManifestKey(namespace, entity));
  return stored?.manifest || null;
}

// Export function to seed in-memory store (for development)
export function seedManifest(manifest: EntityManifest): void {
  const key = getManifestKey(manifest.namespace, manifest.entity);
  if (!manifestStore.has(key)) {
    manifestStore.set(key, {
      id: generateId(),
      manifest,
      createdAt: new Date(),
    });
  }
}

export { router as manifestRoutes };
