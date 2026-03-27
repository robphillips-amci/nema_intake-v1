import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { TaskSchema } from '../schemas/Task.js';
import type { Task, CreateTask } from '../schemas/Task.js';
import { v4 as uuid } from 'uuid';

export class TaskRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateTask): Promise<Task> {
    const result = await this.db.query(`
      INSERT INTO tasks (
        id, task_number, subject, description, task_type, priority, status, created_date, created_by, due_date, days_until_due, overdue, completed_date, completed_by, completion_notes, waiting_reason, escalated, escalated_to, escalation_date, state,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.task_number, data.subject, data.description, data.task_type, data.priority, data.status, data.created_date, data.created_by, data.due_date, data.days_until_due, data.overdue, data.completed_date, data.completed_by, data.completion_notes, data.waiting_reason, data.escalated, data.escalated_to, data.escalation_date, 'undefined']);

    return TaskSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Task>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'task_number', 'subject', 'task_type', 'priority', 'status', 'created_date', 'due_date', 'completed_date', 'escalated', 'state', 'created_at', 'updated_at'];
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
      SELECT * FROM tasks
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM tasks
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => TaskSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Task | null> {
    const result = await this.db.query(`
      SELECT * FROM tasks
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? TaskSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Task>): Promise<Task> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Task]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE tasks
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return TaskSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE tasks
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


  async findByState(state: string): Promise<Task[]> {
    const result = await this.db.query(`
      SELECT * FROM tasks
      WHERE state = $1 AND deleted_at IS NULL
    `, [state]);

    return result.rows.map(row => TaskSchema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<Task> {
    const result = await this.db.query(`
      UPDATE tasks
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return TaskSchema.parse(result.rows[0]);
  }
}
