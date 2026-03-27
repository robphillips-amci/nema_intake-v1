import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { MutualAidAgreementSchema } from '../schemas/MutualAidAgreement.js';
import type { MutualAidAgreement, CreateMutualAidAgreement } from '../schemas/MutualAidAgreement.js';
import { v4 as uuid } from 'uuid';

export class MutualAidAgreementRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateMutualAidAgreement): Promise<MutualAidAgreement> {
    const result = await this.db.query(`
      INSERT INTO mutualaidagreements (
        id, agreement_type, agreement_name, parties, effective_date, expiration_date, agreement_document, cost_reimbursement_terms, resource_types_covered, notification_requirements, insurance_liability_terms, primary_contact_name, primary_contact_email, primary_contact_phone, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.agreement_type, data.agreement_name, data.parties, data.effective_date, data.expiration_date, data.agreement_document, data.cost_reimbursement_terms, data.resource_types_covered, data.notification_requirements, data.insurance_liability_terms, data.primary_contact_name, data.primary_contact_email, data.primary_contact_phone, data.created_by ?? null, data.updated_by ?? null, 'draft']);

    return MutualAidAgreementSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<MutualAidAgreement>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM mutualaidagreements
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM mutualaidagreements
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => MutualAidAgreementSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<MutualAidAgreement | null> {
    const result = await this.db.query(`
      SELECT * FROM mutualaidagreements
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? MutualAidAgreementSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<MutualAidAgreement>): Promise<MutualAidAgreement> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof MutualAidAgreement]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE mutualaidagreements
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return MutualAidAgreementSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE mutualaidagreements
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<MutualAidAgreement[]> {
    const result = await this.db.query(`
      SELECT * FROM mutualaidagreements
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => MutualAidAgreementSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<MutualAidAgreement> {
    const result = await this.db.query(`
      UPDATE mutualaidagreements
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return MutualAidAgreementSchema.parse(result.rows[0]);
  }
}
