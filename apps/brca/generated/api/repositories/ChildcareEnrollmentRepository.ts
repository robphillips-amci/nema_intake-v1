import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ChildcareEnrollmentSchema } from '../schemas/ChildcareEnrollment.js';
import type { ChildcareEnrollment, CreateChildcareEnrollment } from '../schemas/ChildcareEnrollment.js';
import { v4 as uuid } from 'uuid';

export class ChildcareEnrollmentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateChildcareEnrollment): Promise<ChildcareEnrollment> {
    const result = await this.db.query(`
      INSERT INTO childcareenrollments (
        id, child_id, program_specific_type, funded_slot_type, classroom_id, classroom_name, primary_teacher, schedule, transportation, authorized_pickups, special_needs, allergies, dietary_restrictions, health_requirements_met, consents, parent_engagement, child_outcomes, attendance_summary, meals_summary, tuition_amount_monthly, tuition_payment_status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.child_id, data.program_specific_type, data.funded_slot_type, data.classroom_id, data.classroom_name, data.primary_teacher, data.schedule, data.transportation, data.authorized_pickups, data.special_needs, data.allergies, data.dietary_restrictions, data.health_requirements_met, data.consents, data.parent_engagement, data.child_outcomes, data.attendance_summary, data.meals_summary, data.tuition_amount_monthly, data.tuition_payment_status, 'undefined']);

    return ChildcareEnrollmentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<ChildcareEnrollment>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'child_id', 'program_specific_type', 'funded_slot_type', 'classroom_id', 'classroom_name', 'primary_teacher', 'tuition_amount_monthly', 'tuition_payment_status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM childcareenrollments
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM childcareenrollments
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ChildcareEnrollmentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<ChildcareEnrollment | null> {
    const result = await this.db.query(`
      SELECT * FROM childcareenrollments
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ChildcareEnrollmentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<ChildcareEnrollment>): Promise<ChildcareEnrollment> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof ChildcareEnrollment]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE childcareenrollments
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ChildcareEnrollmentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE childcareenrollments
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<ChildcareEnrollment[]> {
    const result = await this.db.query(`
      SELECT * FROM childcareenrollments
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ChildcareEnrollmentSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<ChildcareEnrollment> {
    const result = await this.db.query(`
      UPDATE childcareenrollments
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ChildcareEnrollmentSchema.parse(result.rows[0]);
  }
}
