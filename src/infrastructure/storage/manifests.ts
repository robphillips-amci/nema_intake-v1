import { query, withTransaction } from './db.js';
import type { EntityManifest } from '../../core/schema/manifest.js';

export interface StoredManifest {
  id: string;
  entityName: string;
  namespace: string;
  version: string;
  manifest: EntityManifest;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ManifestRow {
  id: string;
  entity_name: string;
  namespace: string;
  version: string;
  manifest: EntityManifest;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

function rowToStoredManifest(row: ManifestRow): StoredManifest {
  return {
    id: row.id,
    entityName: row.entity_name,
    namespace: row.namespace,
    version: row.version,
    manifest: row.manifest,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Create a new manifest
export async function createManifest(manifest: EntityManifest): Promise<StoredManifest> {
  const result = await query<ManifestRow>(
    `INSERT INTO manifests (entity_name, namespace, version, manifest)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [manifest.entity, manifest.namespace, manifest.version || '1.0.0', JSON.stringify(manifest)]
  );

  return rowToStoredManifest(result.rows[0]);
}

// Get active manifest for an entity
export async function getActiveManifest(
  entityName: string,
  namespace: string
): Promise<StoredManifest | null> {
  const result = await query<ManifestRow>(
    `SELECT * FROM manifests
     WHERE entity_name = $1 AND namespace = $2 AND is_active = true
     ORDER BY created_at DESC
     LIMIT 1`,
    [entityName, namespace]
  );

  return result.rows[0] ? rowToStoredManifest(result.rows[0]) : null;
}

// Get manifest by ID
export async function getManifestById(id: string): Promise<StoredManifest | null> {
  const result = await query<ManifestRow>(
    'SELECT * FROM manifests WHERE id = $1',
    [id]
  );

  return result.rows[0] ? rowToStoredManifest(result.rows[0]) : null;
}

// Get specific version of a manifest
export async function getManifestByVersion(
  entityName: string,
  namespace: string,
  version: string
): Promise<StoredManifest | null> {
  const result = await query<ManifestRow>(
    `SELECT * FROM manifests
     WHERE entity_name = $1 AND namespace = $2 AND version = $3`,
    [entityName, namespace, version]
  );

  return result.rows[0] ? rowToStoredManifest(result.rows[0]) : null;
}

// List all manifests for a namespace
export async function listManifests(namespace?: string): Promise<StoredManifest[]> {
  let sql = 'SELECT * FROM manifests';
  const params: string[] = [];

  if (namespace) {
    sql += ' WHERE namespace = $1';
    params.push(namespace);
  }

  sql += ' ORDER BY entity_name, version DESC';

  const result = await query<ManifestRow>(sql, params);
  return result.rows.map(rowToStoredManifest);
}

// Update a manifest (creates new version, deactivates old)
export async function updateManifest(
  entityName: string,
  namespace: string,
  manifest: EntityManifest
): Promise<StoredManifest> {
  return withTransaction(async (client) => {
    // Deactivate existing versions
    await client.query(
      `UPDATE manifests SET is_active = false, updated_at = NOW()
       WHERE entity_name = $1 AND namespace = $2`,
      [entityName, namespace]
    );

    // Insert new version
    const result = await client.query<ManifestRow>(
      `INSERT INTO manifests (entity_name, namespace, version, manifest)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [manifest.entity, manifest.namespace, manifest.version || '1.0.0', JSON.stringify(manifest)]
    );

    return rowToStoredManifest(result.rows[0]);
  });
}

// Deactivate a manifest
export async function deactivateManifest(id: string): Promise<void> {
  await query(
    'UPDATE manifests SET is_active = false, updated_at = NOW() WHERE id = $1',
    [id]
  );
}

// Delete a manifest (hard delete)
export async function deleteManifest(id: string): Promise<void> {
  await query('DELETE FROM manifests WHERE id = $1', [id]);
}
