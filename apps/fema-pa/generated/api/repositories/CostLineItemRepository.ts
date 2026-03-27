import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { CostLineItemSchema } from '../schemas/CostLineItem.js';
import type { CostLineItem, CreateCostLineItem } from '../schemas/CostLineItem.js';
import { v4 as uuid } from 'uuid';

export class CostLineItemRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateCostLineItem): Promise<CostLineItem> {
    const result = await this.db.query(`
      INSERT INTO costlineitems (
        id, project_worksheet_id, cost_type, description, quantity, unit, unit_cost, total_cost, personnel_id, equipment_id, date_of_work, created_by, updated_by,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.project_worksheet_id, data.cost_type, data.description, data.quantity, data.unit, data.unit_cost, data.total_cost, data.personnel_id, data.equipment_id, data.date_of_work, data.created_by ?? null, data.updated_by ?? null]);

    return CostLineItemSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<CostLineItem>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM costlineitems
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM costlineitems
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => CostLineItemSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<CostLineItem | null> {
    const result = await this.db.query(`
      SELECT * FROM costlineitems
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? CostLineItemSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<CostLineItem>): Promise<CostLineItem> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof CostLineItem]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE costlineitems
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return CostLineItemSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE costlineitems
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
