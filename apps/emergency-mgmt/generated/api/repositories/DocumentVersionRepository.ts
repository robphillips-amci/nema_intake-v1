import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { DocumentVersionSchema } from '../schemas/DocumentVersion.js';
import type { DocumentVersion, CreateDocumentVersion } from '../schemas/DocumentVersion.js';
import { v4 as uuid } from 'uuid';

export class DocumentVersionRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateDocumentVersion): Promise<DocumentVersion> {
    const result = await this.db.query(`
      INSERT INTO documentversions (
        id, document_ref, version_number, content, change_summary, created_by, updated_by,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.document_ref, data.version_number, data.content, data.change_summary, data.created_by ?? null, data.updated_by ?? null]);

    return DocumentVersionSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<DocumentVersion>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM documentversions
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM documentversions
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => DocumentVersionSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<DocumentVersion | null> {
    const result = await this.db.query(`
      SELECT * FROM documentversions
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? DocumentVersionSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<DocumentVersion>): Promise<DocumentVersion> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof DocumentVersion]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE documentversions
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return DocumentVersionSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE documentversions
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
