import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { PersonSchema } from '../schemas/Person.js';
import type { Person, CreatePerson } from '../schemas/Person.js';
import { v4 as uuid } from 'uuid';

export class PersonRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreatePerson): Promise<Person> {
    const result = await this.db.query(`
      INSERT INTO persons (
        id, household_id, first_name, middle_name, last_name, suffix, date_of_birth, age, ssn, gender, race, ethnicity, relationship_to_head, roles, primary_language, disabled, disability_type, foster_child, homeless, veteran, email, phone, emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.household_id, data.first_name, data.middle_name, data.last_name, data.suffix, data.date_of_birth, data.age, data.ssn, data.gender, data.race, data.ethnicity, data.relationship_to_head, data.roles, data.primary_language, data.disabled, data.disability_type, data.foster_child, data.homeless, data.veteran, data.email, data.phone, data.emergency_contact_name, data.emergency_contact_phone, data.emergency_contact_relationship]);

    return PersonSchema.parse(result.rows[0]);
  }

  async findByHouseholdId(householdId: string): Promise<Person[]> {
    const result = await this.db.query(`
      SELECT * FROM persons
      WHERE household_id = $1 AND deleted_at IS NULL
      ORDER BY relationship_to_head, first_name
    `, [householdId]);

    return result.rows.map(row => PersonSchema.parse(row));
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Person>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'household_id', 'first_name', 'last_name', 'date_of_birth', 'age', 'gender', 'relationship_to_head', 'primary_language', 'email', 'phone', 'created_at', 'updated_at'];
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
      SELECT * FROM persons
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM persons
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => PersonSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Person | null> {
    const result = await this.db.query(`
      SELECT * FROM persons
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? PersonSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Person>): Promise<Person> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Person]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE persons
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return PersonSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE persons
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
