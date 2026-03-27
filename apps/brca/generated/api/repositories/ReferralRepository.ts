import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ReferralSchema } from '../schemas/Referral.js';
import type { Referral, CreateReferral } from '../schemas/Referral.js';
import { v4 as uuid } from 'uuid';

export class ReferralRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateReferral): Promise<Referral> {
    const result = await this.db.query(`
      INSERT INTO referrals (
        id, referral_number, referral_date, referred_to_organization, organization_contact_name, organization_phone, organization_email, service_needed, service_category, urgency, referral_method, information_shared, consent_obtained, consent_date, status, family_followed_up, appointment_date, services_received, outcome, follow_up_date, notes, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.referral_number, data.referral_date, data.referred_to_organization, data.organization_contact_name, data.organization_phone, data.organization_email, data.service_needed, data.service_category, data.urgency, data.referral_method, data.information_shared, data.consent_obtained, data.consent_date, data.status, data.family_followed_up, data.appointment_date, data.services_received, data.outcome, data.follow_up_date, data.notes, 'undefined']);

    return ReferralSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Referral>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'referral_number', 'referral_date', 'referred_to_organization', 'service_needed', 'service_category', 'urgency', 'status', 'appointment_date', 'follow_up_date', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM referrals
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM referrals
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ReferralSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Referral | null> {
    const result = await this.db.query(`
      SELECT * FROM referrals
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ReferralSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Referral>): Promise<Referral> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Referral]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE referrals
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ReferralSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE referrals
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Referral[]> {
    const result = await this.db.query(`
      SELECT * FROM referrals
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => ReferralSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Referral> {
    const result = await this.db.query(`
      UPDATE referrals
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ReferralSchema.parse(result.rows[0]);
  }
}
