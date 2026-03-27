import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { EquipmentSchema } from '../schemas/Equipment.js';
import type { Equipment, CreateEquipment } from '../schemas/Equipment.js';
import { v4 as uuid } from 'uuid';

export class EquipmentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateEquipment): Promise<Equipment> {
    const result = await this.db.query(`
      INSERT INTO equipments (
        id, equipment_id, description, make_model_year, vin_serial, fema_cost_code, fema_hourly_rate, ownership_status, qr_tag_id, condition_documentation, normal_department, created_by, updated_by, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.equipment_id, data.description, data.make_model_year, data.vin_serial, data.fema_cost_code, data.fema_hourly_rate, data.ownership_status, data.qr_tag_id, data.condition_documentation, data.normal_department, data.created_by ?? null, data.updated_by ?? null, 'available']);

    return EquipmentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Equipment>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(`
      SELECT * FROM equipments
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM equipments
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => EquipmentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Equipment | null> {
    const result = await this.db.query(`
      SELECT * FROM equipments
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? EquipmentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Equipment>): Promise<Equipment> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Equipment]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE equipments
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return EquipmentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE equipments
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Equipment[]> {
    const result = await this.db.query(`
      SELECT * FROM equipments
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => EquipmentSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Equipment> {
    const result = await this.db.query(`
      UPDATE equipments
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return EquipmentSchema.parse(result.rows[0]);
  }
}
