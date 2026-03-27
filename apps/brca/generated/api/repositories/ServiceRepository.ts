import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ServiceSchema } from '../schemas/Service.js';
import type { Service, CreateService } from '../schemas/Service.js';
import { v4 as uuid } from 'uuid';

export class ServiceRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateService): Promise<Service> {
    const result = await this.db.query(`
      INSERT INTO services (
        id, service_number, service_category, service_type, service_date, quantity, unit, dollar_value, funding_source, provided_by, location, description, outcome, follow_up_needed, follow_up_date,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.service_number, data.service_category, data.service_type, data.service_date, data.quantity, data.unit, data.dollar_value, data.funding_source, data.provided_by, data.location, data.description, data.outcome, data.follow_up_needed, data.follow_up_date]);

    return ServiceSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Service>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'service_number', 'service_category', 'service_type', 'service_date', 'quantity', 'dollar_value', 'funding_source', 'provided_by', 'location', 'follow_up_date', 'created_at', 'updated_at'];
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
      SELECT * FROM services
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM services
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ServiceSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Service | null> {
    const result = await this.db.query(`
      SELECT * FROM services
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? ServiceSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Service>): Promise<Service> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Service]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE services
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ServiceSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE services
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
