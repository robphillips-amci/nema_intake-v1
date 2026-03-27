import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { EligibilityDeterminationSchema } from '../schemas/EligibilityDetermination.js';
import type { EligibilityDetermination, CreateEligibilityDetermination } from '../schemas/EligibilityDetermination.js';
import { v4 as uuid } from 'uuid';

export class EligibilityDeterminationRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateEligibilityDetermination): Promise<EligibilityDetermination> {
    const result = await this.db.query(`
      INSERT INTO eligibilitydeterminations (
        id, disaster_event_id, survivor_household_id, survivor_id, program_id, intake_application_id, determination_number, status, determination_method, categorical_basis, income_as_fpl_percent, rule_results, eligibility_reasons, estimated_benefit_amount, dob_offset_amount, net_benefit_amount, determined_at, determined_by, override_reason, expiration_date, next_steps,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.survivor_household_id, data.survivor_id, data.program_id, data.intake_application_id, data.determination_number, data.status, data.determination_method, data.categorical_basis, data.income_as_fpl_percent, data.rule_results, data.eligibility_reasons, data.estimated_benefit_amount, data.dob_offset_amount, data.net_benefit_amount, data.determined_at, data.determined_by, data.override_reason, data.expiration_date, data.next_steps]);

    return EligibilityDeterminationSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<EligibilityDetermination>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM eligibilitydeterminations
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM eligibilitydeterminations
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => EligibilityDeterminationSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<EligibilityDetermination | null> {
    const result = await this.db.query(`
      SELECT * FROM eligibilitydeterminations
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? EligibilityDeterminationSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<EligibilityDetermination>): Promise<EligibilityDetermination> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof EligibilityDetermination]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE eligibilitydeterminations
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return EligibilityDeterminationSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE eligibilitydeterminations
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
