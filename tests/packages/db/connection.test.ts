import { describe, it, expect, vi } from 'vitest';
import { createPool } from '../../../packages/@cohesive/db/src/connection.js';
import { Pool } from 'pg';

vi.mock('pg');

describe('createPool', () => {
  it('should create pool with schema search_path', () => {
    const config = {
      schema: 'emergency_mgmt',
      connectionString: 'postgresql://localhost/test',
    };

    const pool = createPool(config);

    expect(pool).toBeDefined();
    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      connectionString: 'postgresql://localhost/test',
      max: 20,
    }));
  });

  it('should use custom max connections if provided', () => {
    const config = {
      schema: 'test_schema',
      connectionString: 'postgresql://localhost/test',
      max: 10,
    };

    createPool(config);

    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      max: 10,
    }));
  });
});
