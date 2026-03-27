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
        id, determination_number, household_id, person_id, program_id, application_id, determination_date, status, determination_method, determined_by, rule_results, rules_passed, rules_failed, rules_total, eligibility_reasons, categorical_basis, income_data_snapshot, household_data_snapshot, person_data_snapshot, fpl_used, income_as_fpl_percent, effective_date, expiration_date, override_reason, notes, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.determination_number, data.household_id, data.person_id, data.program_id, data.application_id, data.determination_date, data.status, data.determination_method, data.determined_by, data.rule_results, data.rules_passed, data.rules_failed, data.rules_total, data.eligibility_reasons, data.categorical_basis, data.income_data_snapshot, data.household_data_snapshot, data.person_data_snapshot, data.fpl_used, data.income_as_fpl_percent, data.effective_date, data.expiration_date, data.override_reason, data.notes, 'undefined']);

    return EligibilityDeterminationSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<EligibilityDetermination>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'determination_number', 'household_id', 'person_id', 'program_id', 'application_id', 'determination_date', 'status', 'determination_method', 'effective_date', 'expiration_date', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM eligibilitydeterminations
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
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


  async findByState(state: string): Promise<EligibilityDetermination[]> {
    const result = await this.db.query(`
      SELECT * FROM eligibilitydeterminations
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => EligibilityDeterminationSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<EligibilityDetermination> {
    const result = await this.db.query(`
      UPDATE eligibilitydeterminations
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return EligibilityDeterminationSchema.parse(result.rows[0]);
  }
}
