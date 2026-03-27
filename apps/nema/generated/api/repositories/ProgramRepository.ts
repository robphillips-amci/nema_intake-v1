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
        id, program_code, name, description, program_type, category, administering_agency, is_federal, requires_fema_registration, external_application_url, external_application_instructions, can_apply_internally, eligibility_summary, applies_to, assistance_type, max_benefit_amount, requires_citizenship, income_limit_fpl_percent, dob_category, priority_order, is_active, status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.program_code, data.name, data.description, data.program_type, data.category, data.administering_agency, data.is_federal, data.requires_fema_registration, data.external_application_url, data.external_application_instructions, data.can_apply_internally, data.eligibility_summary, data.applies_to, data.assistance_type, data.max_benefit_amount, data.requires_citizenship, data.income_limit_fpl_percent, data.dob_category, data.priority_order, data.is_active, data.status, 'active']);

    return ProgramSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Program>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM programs
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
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
