import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { PolicySchema } from '../schemas/Policy.js';
import type { Policy, CreatePolicy } from '../schemas/Policy.js';
import { v4 as uuid } from 'uuid';

export class PolicyRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreatePolicy): Promise<Policy> {
    const result = await this.db.query(`
      INSERT INTO policys (
        id, policy_type, policy_name, effective_date, policy_document, overtime_trigger_daily, overtime_trigger_weekly, hazard_pay_criteria, callback_pay_criteria, micropurchase_threshold, simplified_acquisition_threshold, has_contingency_clause, uniformly_applied, ai_validation_results, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.policy_type, data.policy_name, data.effective_date, data.policy_document, data.overtime_trigger_daily, data.overtime_trigger_weekly, data.hazard_pay_criteria, data.callback_pay_criteria, data.micropurchase_threshold, data.simplified_acquisition_threshold, data.has_contingency_clause, data.uniformly_applied, data.ai_validation_results, data.created_by ?? null, data.updated_by ?? null, 'draft']);

    return PolicySchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Policy>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM policys
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM policys
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => PolicySchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Policy | null> {
    const result = await this.db.query(`
      SELECT * FROM policys
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? PolicySchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Policy>): Promise<Policy> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Policy]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE policys
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return PolicySchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE policys
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Policy[]> {
    const result = await this.db.query(`
      SELECT * FROM policys
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => PolicySchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Policy> {
    const result = await this.db.query(`
      UPDATE policys
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return PolicySchema.parse(result.rows[0]);
  }
}
