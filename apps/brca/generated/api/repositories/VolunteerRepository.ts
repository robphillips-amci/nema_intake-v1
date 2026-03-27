import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { VolunteerSchema } from '../schemas/Volunteer.js';
import type { Volunteer, CreateVolunteer } from '../schemas/Volunteer.js';
import { v4 as uuid } from 'uuid';

export class VolunteerRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateVolunteer): Promise<Volunteer> {
    const result = await this.db.query(`
      INSERT INTO volunteers (
        id, volunteer_number, volunteer_type, application_date, start_date, end_date, status, background_check_status, background_check_date, background_check_expiration, skills_interests, availability, placements, training_completed, required_training_complete, hours_summary, stipend_eligible, stipend_amount_monthly, hourly_wage, recognition_awards, exit_reason, exit_notes, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.volunteer_number, data.volunteer_type, data.application_date, data.start_date, data.end_date, data.status, data.background_check_status, data.background_check_date, data.background_check_expiration, data.skills_interests, data.availability, data.placements, data.training_completed, data.required_training_complete, data.hours_summary, data.stipend_eligible, data.stipend_amount_monthly, data.hourly_wage, data.recognition_awards, data.exit_reason, data.exit_notes, 'undefined']);

    return VolunteerSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Volunteer>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'volunteer_number', 'volunteer_type', 'application_date', 'start_date', 'end_date', 'status', 'background_check_status', 'background_check_date', 'background_check_expiration', 'state', 'created_at', 'updated_at'];
    let orderBy = 'created_at DESC';
    if (filters.sort) {
      const sortStr = filters.sort as string;
      const isDesc = sortStr.startsWith('-');
      const column = isDesc ? sortStr.slice(1) : sortStr;
      if (validSortColumns.includes(column)) {
        orderBy = `${column} ${isDesc ? 'DESC' : 'ASC'}`;
      }
    }

    const result = await this.db.query(`
      SELECT * FROM volunteers
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM volunteers
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => VolunteerSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Volunteer | null> {
    const result = await this.db.query(`
      SELECT * FROM volunteers
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? VolunteerSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Volunteer>): Promise<Volunteer> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Volunteer]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE volunteers
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return VolunteerSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE volunteers
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Volunteer[]> {
    const result = await this.db.query(`
      SELECT * FROM volunteers
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => VolunteerSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Volunteer> {
    const result = await this.db.query(`
      UPDATE volunteers
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return VolunteerSchema.parse(result.rows[0]);
  }
}
