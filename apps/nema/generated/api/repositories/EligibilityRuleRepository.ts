import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { EligibilityRuleSchema } from '../schemas/EligibilityRule.js';
import type { EligibilityRule, CreateEligibilityRule } from '../schemas/EligibilityRule.js';
import { v4 as uuid } from 'uuid';

export class EligibilityRuleRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateEligibilityRule): Promise<EligibilityRule> {
    const result = await this.db.query(`
      INSERT INTO eligibilityrules (
        id, program_id, rule_code, name, description, applies_to, field_path, operator, value, value_min, value_max, values, rule_logic, priority_order, failure_message, success_message, is_active,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.program_id, data.rule_code, data.name, data.description, data.applies_to, data.field_path, data.operator, data.value, data.value_min, data.value_max, data.values, data.rule_logic, data.priority_order, data.failure_message, data.success_message, data.is_active]);

    return EligibilityRuleSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<EligibilityRule>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM eligibilityrules
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM eligibilityrules
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => EligibilityRuleSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<EligibilityRule | null> {
    const result = await this.db.query(`
      SELECT * FROM eligibilityrules
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? EligibilityRuleSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<EligibilityRule>): Promise<EligibilityRule> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof EligibilityRule]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE eligibilityrules
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return EligibilityRuleSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE eligibilityrules
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
