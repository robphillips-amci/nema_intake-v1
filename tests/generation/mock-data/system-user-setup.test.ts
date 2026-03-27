import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SystemUserSetup } from '../../../src/generation/mock-data/system-user-setup.js';
import type { Pool } from 'pg';

describe('SystemUserSetup', () => {
  let mockPool: Pool;
  let setup: SystemUserSetup;

  beforeEach(() => {
    // Create a mock pool with vi.fn() for all methods
    mockPool = {
      query: vi.fn(),
      connect: vi.fn(),
      end: vi.fn(),
      on: vi.fn(),
      removeListener: vi.fn(),
      totalCount: 0,
      idleCount: 0,
      waitingCount: 0,
    } as any;

    setup = new SystemUserSetup(mockPool);
  });

  describe('ensureExists', () => {
    it('should create system user if not exists', async () => {
      const systemUserId = '00000000-0000-0000-0000-000000000001';

      // Mock SELECT query to return no rows (user doesn't exist)
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [],
        command: 'SELECT',
        rowCount: 0,
        oid: 0,
        fields: []
      } as any);

      // Mock INSERT query
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [],
        command: 'INSERT',
        rowCount: 1,
        oid: 0,
        fields: []
      } as any);

      const userId = await setup.ensureExists(systemUserId);

      expect(userId).toBe(systemUserId);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id FROM platform.users WHERE id = $1',
        [systemUserId]
      );
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO platform.users'),
        expect.arrayContaining([systemUserId])
      );
    });

    it('should return existing user if already exists', async () => {
      const systemUserId = '00000000-0000-0000-0000-000000000001';

      // Mock SELECT query to return existing user
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [{ id: systemUserId }],
        command: 'SELECT',
        rowCount: 1,
        oid: 0,
        fields: []
      } as any);

      const userId = await setup.ensureExists(systemUserId);

      expect(userId).toBe(systemUserId);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id FROM platform.users WHERE id = $1',
        [systemUserId]
      );
      // INSERT should not be called
      expect(mockPool.query).toHaveBeenCalledTimes(1);
    });

    it('should use custom user ID', async () => {
      const customUserId = '00000000-0000-0000-0000-000000000999';

      // Mock SELECT query to return no rows
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [],
        command: 'SELECT',
        rowCount: 0,
        oid: 0,
        fields: []
      } as any);

      // Mock INSERT query
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [],
        command: 'INSERT',
        rowCount: 1,
        oid: 0,
        fields: []
      } as any);

      const userId = await setup.ensureExists(customUserId);

      expect(userId).toBe(customUserId);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id FROM platform.users WHERE id = $1',
        [customUserId]
      );
    });
  });

  describe('checkExists', () => {
    it('should return true if user exists', async () => {
      const systemUserId = '00000000-0000-0000-0000-000000000001';

      // Mock query to return existing user
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [{ id: systemUserId }],
        command: 'SELECT',
        rowCount: 1,
        oid: 0,
        fields: []
      } as any);

      const exists = await setup.checkExists(systemUserId);

      expect(exists).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id FROM platform.users WHERE id = $1',
        [systemUserId]
      );
    });

    it('should return false if user does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000999';

      // Mock query to return no rows
      vi.mocked(mockPool.query).mockResolvedValueOnce({
        rows: [],
        command: 'SELECT',
        rowCount: 0,
        oid: 0,
        fields: []
      } as any);

      const exists = await setup.checkExists(nonExistentId);

      expect(exists).toBe(false);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id FROM platform.users WHERE id = $1',
        [nonExistentId]
      );
    });
  });
});
