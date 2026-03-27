import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { FacilitySchema } from '../schemas/Facility.js';
import type { Facility, CreateFacility } from '../schemas/Facility.js';
import { v4 as uuid } from 'uuid';

export class FacilityRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateFacility): Promise<Facility> {
    const result = await this.db.query(`
      INSERT INTO facilitys (
        id, facility_id, facility_name, address, gps_coordinates, year_built, facility_type, replacement_value, insurance_carrier, insurance_coverage_amount, has_flood_insurance, flood_zone, in_sfha, historic_register_status, historic_register_id, pre_disaster_photos, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.facility_id, data.facility_name, data.address, data.gps_coordinates, data.year_built, data.facility_type, data.replacement_value, data.insurance_carrier, data.insurance_coverage_amount, data.has_flood_insurance, data.flood_zone, data.in_sfha, data.historic_register_status, data.historic_register_id, data.pre_disaster_photos, data.created_by ?? null, data.updated_by ?? null, 'active']);

    return FacilitySchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Facility>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM facilitys
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM facilitys
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => FacilitySchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Facility | null> {
    const result = await this.db.query(`
      SELECT * FROM facilitys
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? FacilitySchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Facility>): Promise<Facility> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Facility]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE facilitys
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return FacilitySchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE facilitys
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Facility[]> {
    const result = await this.db.query(`
      SELECT * FROM facilitys
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => FacilitySchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Facility> {
    const result = await this.db.query(`
      UPDATE facilitys
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return FacilitySchema.parse(result.rows[0]);
  }
}
