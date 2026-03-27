import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { EnrollmentSchema } from '../schemas/Enrollment.js';
import type { Enrollment, CreateEnrollment } from '../schemas/Enrollment.js';
import { v4 as uuid } from 'uuid';

export class EnrollmentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateEnrollment): Promise<Enrollment> {
    const result = await this.db.query(`
      INSERT INTO enrollments (
        id, enrollment_number, program_type, program_year, funding_source, start_date, end_date, planned_end_date, status, waitlist_date, waitlist_rank, enrollment_reason, exit_reason, exit_reason_detail, milestones, recertification_due_date, recertification_status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.enrollment_number, data.program_type, data.program_year, data.funding_source, data.start_date, data.end_date, data.planned_end_date, data.status, data.waitlist_date, data.waitlist_rank, data.enrollment_reason, data.exit_reason, data.exit_reason_detail, data.milestones, data.recertification_due_date, data.recertification_status, 'undefined']);

    return EnrollmentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Enrollment>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'enrollment_number', 'program_type', 'program_year', 'funding_source', 'start_date', 'end_date', 'status', 'waitlist_date', 'waitlist_rank', 'recertification_due_date', 'recertification_status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM enrollments
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM enrollments
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => EnrollmentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Enrollment | null> {
    const result = await this.db.query(`
      SELECT * FROM enrollments
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? EnrollmentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Enrollment>): Promise<Enrollment> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Enrollment]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE enrollments
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return EnrollmentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE enrollments
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Enrollment[]> {
    const result = await this.db.query(`
      SELECT * FROM enrollments
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => EnrollmentSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Enrollment> {
    const result = await this.db.query(`
      UPDATE enrollments
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return EnrollmentSchema.parse(result.rows[0]);
  }
}
