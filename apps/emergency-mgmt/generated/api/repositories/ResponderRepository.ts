import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ResponderSchema } from '../schemas/Responder.js';
import type { Responder, CreateResponder } from '../schemas/Responder.js';
import { v4 as uuid } from 'uuid';

export class ResponderRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateResponder): Promise<Responder> {
    const result = await this.db.query(`
      INSERT INTO responders (
        id, user_id, certifications, specialties, availability_status, contact_number, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.user_id, data.certifications, data.specialties, data.availability_status, data.contact_number, data.created_by ?? null, data.updated_by ?? null, 'active']);

    return ResponderSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Responder>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM responders
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM responders
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ResponderSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Responder | null> {
    const result = await this.db.query(`
      SELECT * FROM responders
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ResponderSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Responder>): Promise<Responder> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Responder]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE responders
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ResponderSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE responders
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Responder[]> {
    const result = await this.db.query(`
      SELECT * FROM responders
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ResponderSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Responder> {
    const result = await this.db.query(`
      UPDATE responders
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ResponderSchema.parse(result.rows[0]);
  }
}
