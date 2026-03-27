import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { AssistanceSchema } from '../schemas/Assistance.js';
import type { Assistance, CreateAssistance } from '../schemas/Assistance.js';
import { v4 as uuid } from 'uuid';

export class AssistanceRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateAssistance): Promise<Assistance> {
    const result = await this.db.query(`
      INSERT INTO assistances (
        id, disaster_event_id, survivor_household_id, program_id, eligibility_determination_id, assistance_number, external_reference, status, assistance_type, amount_approved, amount_received, approval_date, received_date, denial_reason, dob_category, dob_purpose, is_loan, loan_terms, notes, source, verified, verified_by, verified_date,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.survivor_household_id, data.program_id, data.eligibility_determination_id, data.assistance_number, data.external_reference, data.status, data.assistance_type, data.amount_approved, data.amount_received, data.approval_date, data.received_date, data.denial_reason, data.dob_category, data.dob_purpose, data.is_loan, data.loan_terms, data.notes, data.source, data.verified, data.verified_by, data.verified_date]);

    return AssistanceSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Assistance>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM assistances
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM assistances
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => AssistanceSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Assistance | null> {
    const result = await this.db.query(`
      SELECT * FROM assistances
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? AssistanceSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Assistance>): Promise<Assistance> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Assistance]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE assistances
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return AssistanceSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE assistances
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
