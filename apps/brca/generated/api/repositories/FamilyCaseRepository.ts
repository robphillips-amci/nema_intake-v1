import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { FamilyCaseSchema } from '../schemas/FamilyCase.js';
import type { FamilyCase, CreateFamilyCase } from '../schemas/FamilyCase.js';
import { v4 as uuid } from 'uuid';

export class FamilyCaseRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateFamilyCase): Promise<FamilyCase> {
    const result = await this.db.query(`
      INSERT INTO familycases (
        id, case_number, case_type, open_date, close_date, status, presenting_needs, initial_assessment_date, initial_assessment_notes, family_strengths, barriers, goals, baseline_snapshot, outcomes_achieved, last_contact_date, contact_frequency, next_scheduled_contact, closure_reason, closure_notes, follow_up_date, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.case_number, data.case_type, data.open_date, data.close_date, data.status, data.presenting_needs, data.initial_assessment_date, data.initial_assessment_notes, data.family_strengths, data.barriers, data.goals, data.baseline_snapshot, data.outcomes_achieved, data.last_contact_date, data.contact_frequency, data.next_scheduled_contact, data.closure_reason, data.closure_notes, data.follow_up_date, 'undefined']);

    return FamilyCaseSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<FamilyCase>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'case_number', 'case_type', 'open_date', 'close_date', 'status', 'initial_assessment_date', 'last_contact_date', 'next_scheduled_contact', 'follow_up_date', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM familycases
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM familycases
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => FamilyCaseSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<FamilyCase | null> {
    const result = await this.db.query(`
      SELECT * FROM familycases
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? FamilyCaseSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<FamilyCase>): Promise<FamilyCase> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof FamilyCase]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE familycases
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return FamilyCaseSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE familycases
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<FamilyCase[]> {
    const result = await this.db.query(`
      SELECT * FROM familycases
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => FamilyCaseSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<FamilyCase> {
    const result = await this.db.query(`
      UPDATE familycases
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return FamilyCaseSchema.parse(result.rows[0]);
  }
}
