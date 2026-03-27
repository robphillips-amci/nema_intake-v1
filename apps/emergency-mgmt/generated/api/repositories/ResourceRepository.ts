import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ResourceSchema } from '../schemas/Resource.js';
import type { Resource, CreateResource } from '../schemas/Resource.js';
import { v4 as uuid } from 'uuid';

export class ResourceRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateResource): Promise<Resource> {
    const result = await this.db.query(`
      INSERT INTO resources (
        id, name, type, quantity, location_ref, incident_ref, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.name, data.type, data.quantity, data.location_ref, data.incident_ref, data.created_by ?? null, data.updated_by ?? null, 'available']);

    return ResourceSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Resource>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM resources
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM resources
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ResourceSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Resource | null> {
    const result = await this.db.query(`
      SELECT * FROM resources
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ResourceSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Resource>): Promise<Resource> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Resource]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE resources
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ResourceSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE resources
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Resource[]> {
    const result = await this.db.query(`
      SELECT * FROM resources
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ResourceSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Resource> {
    const result = await this.db.query(`
      UPDATE resources
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ResourceSchema.parse(result.rows[0]);
  }

  async findAssignedTo(userId: string): Promise<Resource[]> {
    const result = await this.db.query(`
      SELECT * FROM resources
      WHERE assigned_to = $1 AND deleted_at IS NULL
    `, [userId]);

    return result.rows.map(row => ResourceSchema.parse(row));
  }
}
