import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { DocumentSchema } from '../schemas/Document.js';
import type { Document, CreateDocument } from '../schemas/Document.js';
import { v4 as uuid } from 'uuid';

export class DocumentRepository {
  constructor(private db: DatabasePool) {}

  async create(data: CreateDocument): Promise<Document> {
    const result = await this.db.query(`
      INSERT INTO documents (
        id, document_number, document_type, document_category, file_name, file_path, file_size_bytes, mime_type, uploaded_by, upload_date, upload_method, description, document_date, expiration_date, expired, days_until_expiration, verified_by, verified_date, verification_notes, requires_signature, signature_status, signed_by, signature_date, signature_ip_address, signature_method, signature_envelope_id, document_version, replaces_document_id, tags, confidential,
        created_at, updated_at, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, NOW(), NOW(), 1)
      RETURNING *
    `, [uuid(), data.document_number, data.document_type, data.document_category, data.file_name, data.file_path, data.file_size_bytes, data.mime_type, data.uploaded_by, data.upload_date, data.upload_method, data.description, data.document_date, data.expiration_date, data.expired, data.days_until_expiration, data.verified_by, data.verified_date, data.verification_notes, data.requires_signature, data.signature_status, data.signed_by, data.signature_date, data.signature_ip_address, data.signature_method, data.signature_envelope_id, data.document_version, data.replaces_document_id, data.tags, data.confidential]);

    return DocumentSchema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<Document>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    // Handle sorting - validate column name to prevent SQL injection
    const validSortColumns = ['id', 'document_number', 'document_type', 'document_category', 'file_name', 'upload_date', 'document_date', 'expiration_date', 'verified_date', 'signature_status', 'confidential', 'created_at', 'updated_at'];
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
      SELECT * FROM documents
      WHERE deleted_at IS NULL
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countResult = await this.db.query(`
      SELECT COUNT(*) FROM documents
      WHERE deleted_at IS NULL
    `);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => DocumentSchema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<Document | null> {
    const result = await this.db.query(`
      SELECT * FROM documents
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    return result.rows[0] ? DocumentSchema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<Document>): Promise<Document> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');
    const values = fields.map(field => data[field as keyof Document]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? `${setClauses}, ` : '';

    const result = await this.db.query(`
      UPDATE documents
      SET ${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    `, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return DocumentSchema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(`
      UPDATE documents
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    `, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }


}
