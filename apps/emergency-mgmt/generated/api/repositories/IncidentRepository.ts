import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { IncidentSchema } from '../schemas/Incident.js';
import type { Incident, CreateIncident } from '../schemas/Incident.js';
import { v4 as uuid } from 'uuid';

export class IncidentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateIncident): Promise<Incident> {
    const result = await this.db.query(`
      INSERT INTO incidents (
        id, title, description, severity, location, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.title, data.description, data.severity, data.location, data.created_by ?? null, data.updated_by ?? null, 'new']);

    return IncidentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Incident>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM incidents
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM incidents
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => IncidentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Incident | null> {
    const result = await this.db.query(`
      SELECT * FROM incidents
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? IncidentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Incident>): Promise<Incident> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Incident]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE incidents
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return IncidentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE incidents
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Incident[]> {
    const result = await this.db.query(`
      SELECT * FROM incidents
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => IncidentSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Incident> {
    const result = await this.db.query(`
      UPDATE incidents
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return IncidentSchema.parse(result.rows[0]);
  }

  async findAssignedTo(userId: string): Promise<Incident[]> {
    const result = await this.db.query(`
      SELECT * FROM incidents
      WHERE assigned_to = $1 AND deleted_at IS NULL
    `, [userId]);

    return result.rows.map(row => IncidentSchema.parse(row));
  }
}
