import type { Pool } from 'pg';

export class SystemUserSetup {
  constructor(private pool: Pool) {}

  /**
   * Ensures system seed user exists, creates if not found
   * @param userId System user ID (default: '00000000-0000-0000-0000-000000000001')
   * @returns User ID
   */
  async ensureExists(userId: string = '00000000-0000-0000-0000-000000000001'): Promise<string> {
    const exists = await this.checkExists(userId);

    if (!exists) {
      await this.createUser(userId);
    }

    return userId;
  }

  /**
   * Checks if system user exists
   * @param userId User ID to check
   * @returns True if user exists, false otherwise
   */
  async checkExists(userId: string): Promise<boolean> {
    const result = await this.pool.query(
      'SELECT id FROM platform.users WHERE id = $1',
      [userId]
    );

    return result.rows.length > 0;
  }

  /**
   * Creates system seed user in platform.users table
   * @param userId User ID to create
   */
  private async createUser(userId: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO platform.users (id, username, email, full_name, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [userId, 'system.seed', 'seed@system.local', 'System Seed User']
    );
  }
}
