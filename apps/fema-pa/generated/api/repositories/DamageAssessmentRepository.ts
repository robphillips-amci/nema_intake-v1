import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { DamageAssessmentSchema } from '../schemas/DamageAssessment.js';
import type { DamageAssessment, CreateDamageAssessment } from '../schemas/DamageAssessment.js';
import { v4 as uuid } from 'uuid';

export class DamageAssessmentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateDamageAssessment): Promise<DamageAssessment> {
    const result = await this.db.query(`
      INSERT INTO damageassessments (
        id, assessment_id, facility_id, disaster_number, assessment_date, assessor_name, damage_category, estimated_damage_cost, damage_description, damage_photos, gps_coordinates, in_designated_area, preliminary_eligibility, recommended_category, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.assessment_id, data.facility_id, data.disaster_number, data.assessment_date, data.assessor_name, data.damage_category, data.estimated_damage_cost, data.damage_description, data.damage_photos, data.gps_coordinates, data.in_designated_area, data.preliminary_eligibility, data.recommended_category, data.created_by ?? null, data.updated_by ?? null, 'scheduled']);

    return DamageAssessmentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<DamageAssessment>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM damageassessments
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM damageassessments
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => DamageAssessmentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<DamageAssessment | null> {
    const result = await this.db.query(`
      SELECT * FROM damageassessments
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? DamageAssessmentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<DamageAssessment>): Promise<DamageAssessment> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof DamageAssessment]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE damageassessments
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return DamageAssessmentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE damageassessments
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<DamageAssessment[]> {
    const result = await this.db.query(`
      SELECT * FROM damageassessments
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => DamageAssessmentSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<DamageAssessment> {
    const result = await this.db.query(`
      UPDATE damageassessments
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return DamageAssessmentSchema.parse(result.rows[0]);
  }

  async findAssignedTo(userId: string): Promise<DamageAssessment[]> {
    const result = await this.db.query(`
      SELECT * FROM damageassessments
      WHERE assigned_to = $1 AND deleted_at IS NULL
    `, [userId]);

    return result.rows.map(row => DamageAssessmentSchema.parse(row));
  }
}
