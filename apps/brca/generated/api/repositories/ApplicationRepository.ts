import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ApplicationSchema } from '../schemas/Application.js';
import type { Application, CreateApplication } from '../schemas/Application.js';
import { v4 as uuid } from 'uuid';

export class ApplicationRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateApplication): Promise<Application> {
    const result = await this.db.query(`
      INSERT INTO applications (
        id, application_number, application_date, application_method, programs_requested, priority_score, homeless_points, foster_child_points, working_parent_points, over_income_points, referral_source, status, submission_complete, reviewed_by, reviewed_date, determination_date, determination_letter_sent, determination_letter_sent_date, notes, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.application_number, data.application_date, data.application_method, data.programs_requested, data.priority_score, data.homeless_points, data.foster_child_points, data.working_parent_points, data.over_income_points, data.referral_source, data.status, data.submission_complete, data.reviewed_by, data.reviewed_date, data.determination_date, data.determination_letter_sent, data.determination_letter_sent_date, data.notes, 'undefined']);

    return ApplicationSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Application>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'application_number', 'application_date', 'application_method', 'priority_score', 'status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM applications
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM applications
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ApplicationSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Application | null> {
    const result = await this.db.query(`
      SELECT * FROM applications
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ApplicationSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Application>): Promise<Application> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Application]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE applications
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ApplicationSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE applications
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Application[]> {
    const result = await this.db.query(`
      SELECT * FROM applications
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ApplicationSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Application> {
    const result = await this.db.query(`
      UPDATE applications
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ApplicationSchema.parse(result.rows[0]);
  }
}
