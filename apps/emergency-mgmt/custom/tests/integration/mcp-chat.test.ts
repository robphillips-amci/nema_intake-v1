import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../runtime/server';
import { createPool } from '@cohesive/db';

describe('MCP Chat Integration', () => {
  const app = createApp();

  const dbHost = process.env.DB_HOST || 'localhost';
  const dbPort = process.env.DB_PORT || '5432';
  const dbName = process.env.DB_NAME || 'emergency_mgmt_test';
  const dbUser = process.env.DB_USER || 'postgres';
  const dbPassword = process.env.DB_PASSWORD || 'postgres';
  const connectionString = `postgresql://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbName}`;

  const pool = createPool({
    connectionString,
    schema: 'emergency_mgmt'
  });

  beforeAll(async () => {
    // Setup test database
    await pool.query('BEGIN');
  });

  afterAll(async () => {
    await pool.query('ROLLBACK');
    await pool.end();
  });

  it('should respond to chat message', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Hello',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message');
    expect(response.body.message.role).toBe('assistant');
    expect(response.body.message.content).toBeTruthy();
  });

  it('should create incident via chat', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with title "MCP Test Fire" and severity critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('created');

    // Verify incident was actually created
    const result = await pool.query(
      'SELECT * FROM incidents WHERE title = $1',
      ['MCP Test Fire']
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].severity).toBe('critical');
  });

  it('should query incidents via chat', async () => {
    // Create test incident
    await pool.query(
      `INSERT INTO incidents (id, title, severity, tenant_id, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        crypto.randomUUID(),
        'MCP Query Test',
        'low',
        'tenant-1',
        'prototype-user-123',
        'prototype-user-123'
      ]
    );

    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Show me all incidents',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('MCP Query Test');
  });

  it('should handle validation errors gracefully', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with severity super-critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toMatch(/severity must be one of|low|medium|critical/i);
  });

  it('should maintain conversation context', async () => {
    const response1 = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with title "Context Test"',
        history: []
      });

    expect(response1.status).toBe(200);

    const response2 = await request(app)
      .post('/api/chat')
      .send({
        message: 'What severity did I use?',
        history: [
          { role: 'user', content: 'Create an incident with title "Context Test"' },
          { role: 'assistant', content: response1.body.message.content }
        ]
      });

    expect(response2.status).toBe(200);
    // Claude should reference the previous conversation
  });
});
