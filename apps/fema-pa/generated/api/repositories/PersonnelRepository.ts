import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { PersonnelSchema } from '../schemas/Personnel.js';
import type { Personnel, CreatePersonnel } from '../schemas/Personnel.js';
import { v4 as uuid } from 'uuid';

export class PersonnelRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreatePersonnel): Promise<Personnel> {
    const result = await this.db.query(`
      INSERT INTO personnels (
        id, employee_id, full_name, job_title, department, hourly_rate, salary_annual, budget_status, employment_type, normal_work_schedule, fringe_rate_regular, fringe_rate_overtime, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.employee_id, data.full_name, data.job_title, data.department, data.hourly_rate, data.salary_annual, data.budget_status, data.employment_type, data.normal_work_schedule, data.fringe_rate_regular, data.fringe_rate_overtime, data.created_by ?? null, data.updated_by ?? null, 'active']);

    return PersonnelSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Personnel>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM personnels
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM personnels
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => PersonnelSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Personnel | null> {
    const result = await this.db.query(`
      SELECT * FROM personnels
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? PersonnelSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Personnel>): Promise<Personnel> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Personnel]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE personnels
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return PersonnelSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE personnels
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Personnel[]> {
    const result = await this.db.query(`
      SELECT * FROM personnels
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => PersonnelSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Personnel> {
    const result = await this.db.query(`
      UPDATE personnels
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return PersonnelSchema.parse(result.rows[0]);
  }
}
