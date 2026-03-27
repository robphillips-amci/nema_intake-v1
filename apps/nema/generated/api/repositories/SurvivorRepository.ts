import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { SurvivorSchema } from '../schemas/Survivor.js';
import type { Survivor, CreateSurvivor } from '../schemas/Survivor.js';
import { v4 as uuid } from 'uuid';

export class SurvivorRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateSurvivor): Promise<Survivor> {
    const result = await this.db.query(`
      INSERT INTO survivors (
        id, disaster_event_id, survivor_household_id, first_name, middle_name, last_name, date_of_birth, ssn_last4, has_full_ssn, citizenship_status, phone_primary, phone_secondary, email, preferred_contact, preferred_language, other_language, is_head_of_household, relationship_to_head, has_disability, requires_accessibility, is_veteran, is_active_military,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.survivor_household_id, data.first_name, data.middle_name, data.last_name, data.date_of_birth, data.ssn_last4, data.has_full_ssn, data.citizenship_status, data.phone_primary, data.phone_secondary, data.email, data.preferred_contact, data.preferred_language, data.other_language, data.is_head_of_household, data.relationship_to_head, data.has_disability, data.requires_accessibility, data.is_veteran, data.is_active_military]);

    return SurvivorSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Survivor>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM survivors
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM survivors
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => SurvivorSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Survivor | null> {
    const result = await this.db.query(`
      SELECT * FROM survivors
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? SurvivorSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Survivor>): Promise<Survivor> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Survivor]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE survivors
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return SurvivorSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE survivors
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
