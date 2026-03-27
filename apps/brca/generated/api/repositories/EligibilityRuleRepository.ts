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
        id, rule_code, name, description, program_id, rule_type, applies_to, field_path, operator, value, value_min, value_max, values, rule_logic, failure_message, success_message, priority_order, is_active, effective_date, expiration_date,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.rule_code, data.name, data.description, data.program_id, data.rule_type, data.applies_to, data.field_path, data.operator, data.value, data.value_min, data.value_max, data.values, data.rule_logic, data.failure_message, data.success_message, data.priority_order, data.is_active, data.effective_date, data.expiration_date]);

    return EligibilityRuleSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<EligibilityRule>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'rule_code', 'name', 'program_id', 'rule_type', 'applies_to', 'priority_order', 'is_active', 'created_at', 'updated_at'];
    let orderBy = 'created_at DESC';
    if (filters.sort) {
      const sortStr = filters.sort as string;
      const isDesc = sortStr.startsWith('-');
      const column = isDesc ? sortStr.slice(1) : sortStr;
      if (validSortColumns.includes(column)) {
        orderBy = `${column} ${isDesc ? 'DESC' : 'ASC'}`;
      }
    }

    // Build WHERE clause with filters
    const whereClauses = ['deleted_at IS NULL'];
    const params: any[] = [];
    let paramIndex = 1;

    // Filter by program_id if provided
    if (filters.filters?.program_id) {
      whereClauses.push(`program_id = $${paramIndex}`);
      params.push(filters.filters.program_id);
      paramIndex++;
    }

    // Filter by rule_type if provided
    if (filters.filters?.rule_type) {
      whereClauses.push(`rule_type = $${paramIndex}`);
      params.push(filters.filters.rule_type);
      paramIndex++;
    }

    const whereClause = whereClauses.join(' AND ');

    const result = await this.db.query(`
      SELECT * FROM eligibilityrules
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM eligibilityrules
      WHERE ${whereClause}
    `, params);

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

  async findByProgramId(programId: string, activeOnly: boolean = true): Promise<EligibilityRule[]> {
    const query = activeOnly
      ? `SELECT * FROM eligibilityrules WHERE program_id = $1 AND is_active = true AND deleted_at IS NULL ORDER BY priority_order`
      : `SELECT * FROM eligibilityrules WHERE program_id = $1 AND deleted_at IS NULL ORDER BY priority_order`;

    const result = await this.db.query(query, [programId]);
    return result.rows.map(row => EligibilityRuleSchema.parse(row));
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
