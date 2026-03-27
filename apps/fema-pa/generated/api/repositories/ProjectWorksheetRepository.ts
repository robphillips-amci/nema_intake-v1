import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ProjectWorksheetSchema } from '../schemas/ProjectWorksheet.js';
import type { ProjectWorksheet, CreateProjectWorksheet } from '../schemas/ProjectWorksheet.js';
import { v4 as uuid } from 'uuid';

export class ProjectWorksheetRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateProjectWorksheet): Promise<ProjectWorksheet> {
    const result = await this.db.query(`
      INSERT INTO projectworksheets (
        id, pw_number, disaster_number, fema_pa_id, project_title, damage_description, scope_of_work, category, project_size, estimated_cost, actual_cost, federal_share_percentage, incident_start_date, incident_end_date, rpa_submission_deadline, completion_deadline, work_type, primary_facility_id, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.pw_number, data.disaster_number, data.fema_pa_id, data.project_title, data.damage_description, data.scope_of_work, data.category, data.project_size, data.estimated_cost, data.actual_cost, data.federal_share_percentage, data.incident_start_date, data.incident_end_date, data.rpa_submission_deadline, data.completion_deadline, data.work_type, data.primary_facility_id, data.created_by ?? null, data.updated_by ?? null, 'draft']);

    return ProjectWorksheetSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<ProjectWorksheet>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM projectworksheets
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM projectworksheets
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ProjectWorksheetSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<ProjectWorksheet | null> {
    const result = await this.db.query(`
      SELECT * FROM projectworksheets
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ProjectWorksheetSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<ProjectWorksheet>): Promise<ProjectWorksheet> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof ProjectWorksheet]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE projectworksheets
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ProjectWorksheetSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE projectworksheets
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<ProjectWorksheet[]> {
    const result = await this.db.query(`
      SELECT * FROM projectworksheets
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ProjectWorksheetSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<ProjectWorksheet> {
    const result = await this.db.query(`
      UPDATE projectworksheets
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ProjectWorksheetSchema.parse(result.rows[0]);
  }

  async findAssignedTo(userId: string): Promise<ProjectWorksheet[]> {
    const result = await this.db.query(`
      SELECT * FROM projectworksheets
      WHERE assigned_to = $1 AND deleted_at IS NULL
    `, [userId]);

    return result.rows.map(row => ProjectWorksheetSchema.parse(row));
  }
}
