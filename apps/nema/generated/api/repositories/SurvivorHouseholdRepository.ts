import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { SurvivorHouseholdSchema } from '../schemas/SurvivorHousehold.js';
import type { SurvivorHousehold, CreateSurvivorHousehold } from '../schemas/SurvivorHousehold.js';
import { v4 as uuid } from 'uuid';

export class SurvivorHouseholdRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateSurvivorHousehold): Promise<SurvivorHousehold> {
    const result = await this.db.query(`
      INSERT INTO survivorhouseholds (
        id, disaster_event_id, household_number, head_survivor_id, household_size, damaged_address, damaged_address_county, damaged_address_state, damaged_address_zip, current_address, is_displaced, owns_or_rents, damage_level, home_habitable, water_damage_height, pre_disaster_annual_income, current_annual_income, income_verified, receives_snap, receives_tanf, receives_ssi, has_homeowners_insurance, has_flood_insurance, has_renters_insurance, insurance_claim_filed, insurance_settlement_amount, insurance_claim_status, personal_property_damaged, vehicle_damaged, has_disaster_related_death, needs_temporary_housing, needs_home_repair, has_medical_needs, has_childcare_needs, employment_impacted, consent_share_information, consent_date, status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.disaster_event_id, data.household_number, data.head_survivor_id, data.household_size, data.damaged_address, data.damaged_address_county, data.damaged_address_state, data.damaged_address_zip, data.current_address, data.is_displaced, data.owns_or_rents, data.damage_level, data.home_habitable, data.water_damage_height, data.pre_disaster_annual_income, data.current_annual_income, data.income_verified, data.receives_snap, data.receives_tanf, data.receives_ssi, data.has_homeowners_insurance, data.has_flood_insurance, data.has_renters_insurance, data.insurance_claim_filed, data.insurance_settlement_amount, data.insurance_claim_status, data.personal_property_damaged, data.vehicle_damaged, data.has_disaster_related_death, data.needs_temporary_housing, data.needs_home_repair, data.has_medical_needs, data.has_childcare_needs, data.employment_impacted, data.consent_share_information, data.consent_date, data.status, 'draft']);

    return SurvivorHouseholdSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<SurvivorHousehold>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM survivorhouseholds
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM survivorhouseholds
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => SurvivorHouseholdSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<SurvivorHousehold | null> {
    const result = await this.db.query(`
      SELECT * FROM survivorhouseholds
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? SurvivorHouseholdSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<SurvivorHousehold>): Promise<SurvivorHousehold> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof SurvivorHousehold]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE survivorhouseholds
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return SurvivorHouseholdSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE survivorhouseholds
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<SurvivorHousehold[]> {
    const result = await this.db.query(`
      SELECT * FROM survivorhouseholds
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => SurvivorHouseholdSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<SurvivorHousehold> {
    const result = await this.db.query(`
      UPDATE survivorhouseholds
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return SurvivorHouseholdSchema.parse(result.rows[0]);
  }
}
