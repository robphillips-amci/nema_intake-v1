import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { HouseholdSchema } from '../schemas/Household.js';
import type { Household, CreateHousehold } from '../schemas/Household.js';
import { v4 as uuid } from 'uuid';

export class HouseholdRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateHousehold): Promise<Household> {
    const result = await this.db.query(`
      INSERT INTO households (
        id, household_number, primary_address, mailing_address, phone_primary, phone_secondary, email, preferred_contact_method, preferred_language, other_language, household_size, total_annual_income, income_verified_date, income_verification_expiry, county, homeless, veteran_household, receives_snap, receives_tanf, receives_ssi, consent_share_information, consent_date, status, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.household_number, data.primary_address, data.mailing_address, data.phone_primary, data.phone_secondary, data.email, data.preferred_contact_method, data.preferred_language, data.other_language, data.household_size, data.total_annual_income, data.income_verified_date, data.income_verification_expiry, data.county, data.homeless, data.veteran_household, data.receives_snap, data.receives_tanf, data.receives_ssi, data.consent_share_information, data.consent_date, data.status, data.status || 'active']);

    return HouseholdSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Household>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'household_number', 'phone_primary', 'email', 'preferred_language', 'household_size', 'total_annual_income', 'income_verified_date', 'county', 'status', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM households
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM households
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => HouseholdSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Household | null> {
    const result = await this.db.query(`
      SELECT * FROM households
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? HouseholdSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Household>): Promise<Household> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Household]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE households
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return HouseholdSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE households
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Household[]> {
    const result = await this.db.query(`
      SELECT * FROM households
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => HouseholdSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Household> {
    const result = await this.db.query(`
      UPDATE households
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return HouseholdSchema.parse(result.rows[0]);
  }
}
