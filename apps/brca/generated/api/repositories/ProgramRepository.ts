import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ProgramSchema } from '../schemas/Program.js';
import type { Program, CreateProgram } from '../schemas/Program.js';
import { v4 as uuid } from 'uuid';

export class ProgramRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateProgram): Promise<Program> {
    const result = await this.db.query(`
      INSERT INTO programs (
        id, program_code, name, description, program_type, category, eligibility_summary, applies_to, person_role_filter, funding_source, application_period, application_open_date, application_close_date, max_enrollment, current_enrollment, waitlist_enabled, required_documents, income_limit_fpl_percent, categorical_eligibility, is_active, status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.program_code, data.name, data.description, data.program_type, data.category, data.eligibility_summary, data.applies_to, data.person_role_filter, data.funding_source, data.application_period, data.application_open_date, data.application_close_date, data.max_enrollment, data.current_enrollment, data.waitlist_enabled, data.required_documents, data.income_limit_fpl_percent, data.categorical_eligibility, data.is_active, data.status, data.status || 'active']);

    return ProgramSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Program>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'program_code', 'name', 'program_type', 'category', 'funding_source', 'application_open_date', 'application_close_date', 'max_enrollment', 'current_enrollment', 'is_active', 'status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM programs
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM programs
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ProgramSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Program | null> {
    const result = await this.db.query(`
      SELECT * FROM programs
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ProgramSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Program>): Promise<Program> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Program]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE programs
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ProgramSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE programs
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Program[]> {
    const result = await this.db.query(`
      SELECT * FROM programs
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ProgramSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Program> {
    const result = await this.db.query(`
      UPDATE programs
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ProgramSchema.parse(result.rows[0]);
  }
}
