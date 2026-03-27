import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { WeatherizationProjectSchema } from '../schemas/WeatherizationProject.js';
import type { WeatherizationProject, CreateWeatherizationProject } from '../schemas/WeatherizationProject.js';
import { v4 as uuid } from 'uuid';

export class WeatherizationProjectRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateWeatherizationProject): Promise<WeatherizationProject> {
    const result = await this.db.query(`
      INSERT INTO weatherizationprojects (
        id, project_number, property_address, property_type, homeowner_name, ownership_verified, year_built, square_footage, heating_fuel, application_date, audit_scheduled_date, audit_completed_date, auditor_name, blower_door_pre_cfm, blower_door_post_cfm, estimated_energy_savings_kwh, estimated_energy_savings_therms, estimated_cost_savings_annual, measures, total_estimated_cost, total_actual_cost, safety_issues, contractor_id, contractor_name, work_order_issued_date, work_start_date, work_completion_date, homeowner_signed_completion, qc_inspector_name, qc_inspection_date, qc_passed, qc_issues, qc_issues_resolved, payment_status, invoice_amount, invoice_date, payment_date, funding_source, status, cancellation_reason, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.project_number, data.property_address, data.property_type, data.homeowner_name, data.ownership_verified, data.year_built, data.square_footage, data.heating_fuel, data.application_date, data.audit_scheduled_date, data.audit_completed_date, data.auditor_name, data.blower_door_pre_cfm, data.blower_door_post_cfm, data.estimated_energy_savings_kwh, data.estimated_energy_savings_therms, data.estimated_cost_savings_annual, data.measures, data.total_estimated_cost, data.total_actual_cost, data.safety_issues, data.contractor_id, data.contractor_name, data.work_order_issued_date, data.work_start_date, data.work_completion_date, data.homeowner_signed_completion, data.qc_inspector_name, data.qc_inspection_date, data.qc_passed, data.qc_issues, data.qc_issues_resolved, data.payment_status, data.invoice_amount, data.invoice_date, data.payment_date, data.funding_source, data.status, data.cancellation_reason, 'undefined']);

    return WeatherizationProjectSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<WeatherizationProject>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'project_number', 'property_type', 'homeowner_name', 'year_built', 'square_footage', 'application_date', 'audit_scheduled_date', 'audit_completed_date', 'work_start_date', 'work_completion_date', 'qc_inspection_date', 'payment_status', 'funding_source', 'status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM weatherizationprojects
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM weatherizationprojects
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => WeatherizationProjectSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<WeatherizationProject | null> {
    const result = await this.db.query(`
      SELECT * FROM weatherizationprojects
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? WeatherizationProjectSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<WeatherizationProject>): Promise<WeatherizationProject> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof WeatherizationProject]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE weatherizationprojects
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return WeatherizationProjectSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE weatherizationprojects
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<WeatherizationProject[]> {
    const result = await this.db.query(`
      SELECT * FROM weatherizationprojects
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => WeatherizationProjectSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<WeatherizationProject> {
    const result = await this.db.query(`
      UPDATE weatherizationprojects
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return WeatherizationProjectSchema.parse(result.rows[0]);
  }
}
