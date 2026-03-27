import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { IntakeApplicationSchema } from '../schemas/IntakeApplication.js';
import type { IntakeApplication, CreateIntakeApplication } from '../schemas/IntakeApplication.js';
import { v4 as uuid } from 'uuid';

export class IntakeApplicationRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateIntakeApplication): Promise<IntakeApplication> {
    const result = await this.db.query(`
      INSERT INTO intakeapplications (
        id, disaster_event_id, survivor_household_id, application_number, verification_code, phone_number, current_section, current_step, completed_sections, answers, started_at, last_saved_at, submitted_at, submission_ip, device_type, language_used, assisted_by, status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.survivor_household_id, data.application_number, data.verification_code, data.phone_number, data.current_section, data.current_step, data.completed_sections, data.answers, data.started_at, data.last_saved_at, data.submitted_at, data.submission_ip, data.device_type, data.language_used, data.assisted_by, data.status, 'in_progress']);

    return IntakeApplicationSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<IntakeApplication>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM intakeapplications
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM intakeapplications
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => IntakeApplicationSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<IntakeApplication | null> {
    const result = await this.db.query(`
      SELECT * FROM intakeapplications
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? IntakeApplicationSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<IntakeApplication>): Promise<IntakeApplication> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof IntakeApplication]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE intakeapplications
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return IntakeApplicationSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE intakeapplications
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<IntakeApplication[]> {
    const result = await this.db.query(`
      SELECT * FROM intakeapplications
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => IntakeApplicationSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<IntakeApplication> {
    const result = await this.db.query(`
      UPDATE intakeapplications
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return IntakeApplicationSchema.parse(result.rows[0]);
  }
}
