import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { DisasterEventSchema } from '../schemas/DisasterEvent.js';
import type { DisasterEvent, CreateDisasterEvent } from '../schemas/DisasterEvent.js';
import { v4 as uuid } from 'uuid';

export class DisasterEventRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateDisasterEvent): Promise<DisasterEvent> {
    const result = await this.db.query(`
      INSERT INTO disasterevents (
        id, disaster_number, disaster_name, disaster_type, state_abbr, declared_counties, declaration_date, incident_period_start, incident_period_end, intake_open_date, intake_close_date, fema_ia_available, sba_loans_available, welcome_message, contact_phone, drc_locations, is_active, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_number, data.disaster_name, data.disaster_type, data.state_abbr, data.declared_counties, data.declaration_date, data.incident_period_start, data.incident_period_end, data.intake_open_date, data.intake_close_date, data.fema_ia_available, data.sba_loans_available, data.welcome_message, data.contact_phone, data.drc_locations, data.is_active, 'intake_open']);

    return DisasterEventSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<DisasterEvent>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM disasterevents
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM disasterevents
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => DisasterEventSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<DisasterEvent | null> {
    const result = await this.db.query(`
      SELECT * FROM disasterevents
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? DisasterEventSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<DisasterEvent>): Promise<DisasterEvent> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof DisasterEvent]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE disasterevents
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return DisasterEventSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE disasterevents
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<DisasterEvent[]> {
    const result = await this.db.query(`
      SELECT * FROM disasterevents
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => DisasterEventSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<DisasterEvent> {
    const result = await this.db.query(`
      UPDATE disasterevents
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return DisasterEventSchema.parse(result.rows[0]);
  }
}
