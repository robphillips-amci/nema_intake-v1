import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { DisasterProgramSchema } from '../schemas/DisasterProgram.js';
import type { DisasterProgram, CreateDisasterProgram } from '../schemas/DisasterProgram.js';
import { v4 as uuid } from 'uuid';

export class DisasterProgramRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateDisasterProgram): Promise<DisasterProgram> {
    const result = await this.db.query(`
      INSERT INTO disasterprograms (
        id, disaster_event_id, program_id, is_active, custom_eligibility_rules, funding_available, funding_used, max_applications, current_applications, priority_order, custom_instructions, application_deadline,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.program_id, data.is_active, data.custom_eligibility_rules, data.funding_available, data.funding_used, data.max_applications, data.current_applications, data.priority_order, data.custom_instructions, data.application_deadline]);

    return DisasterProgramSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<DisasterProgram>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM disasterprograms
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM disasterprograms
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => DisasterProgramSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<DisasterProgram | null> {
    const result = await this.db.query(`
      SELECT * FROM disasterprograms
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? DisasterProgramSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<DisasterProgram>): Promise<DisasterProgram> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof DisasterProgram]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE disasterprograms
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return DisasterProgramSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE disasterprograms
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
