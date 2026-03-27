import { createHash } from 'crypto';
import { exec } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import type { ValidationResult } from '../types.js';

const execAsync = promisify(exec);

export class IntegrationValidator {
  /**
   * Validate app name to prevent shell injection
   */
  private validateAppName(appName: string): void {
    if (!/^[a-z0-9-]+$/.test(appName)) {
      throw new Error(`Invalid app name: ${appName}. Must contain only lowercase letters, numbers, and hyphens.`);
    }
  }

  /**
   * Check if running in CI environment
   */
  isCI(): boolean {
    return process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';
  }

  /**
   * Calculate unique test database port for app
   * Base port 5432 + (hash(appName) % 100)
   */
  getTestDbPort(appName: string): number {
    const hash = createHash('md5').update(appName).digest('hex');
    const offset = parseInt(hash.substring(0, 8), 16) % 100;
    return 5432 + offset;
  }

  /**
   * Start test database using Docker Compose
   * Skips in CI (uses PostgreSQL service)
   */
  async setupTestDatabase(appName: string): Promise<ValidationResult> {
    this.validateAppName(appName);

    if (this.isCI()) {
      return {
        valid: true,
        errors: [],
        warnings: ['Using CI database service'],
      };
    }

    try {
      const appDir = join(process.cwd(), 'apps', appName);
      const composeFile = join(appDir, 'docker-compose.test.yml');

      await execAsync(`docker-compose -f ${composeFile} up -d`, {
        cwd: appDir,
      });

      return {
        valid: true,
        errors: [],
        warnings: [],
      };
    } catch (error) {
      return {
        valid: false,
        errors: [`Failed to start test database: ${error instanceof Error ? error.message : String(error)}`],
        warnings: [],
      };
    }
  }

  /**
   * Stop test database and remove volumes
   * Skips in CI
   */
  async teardownTestDatabase(appName: string): Promise<void> {
    this.validateAppName(appName);

    if (this.isCI()) {
      return;
    }

    try {
      const appDir = join(process.cwd(), 'apps', appName);
      const composeFile = join(appDir, 'docker-compose.test.yml');

      await execAsync(`docker-compose -f ${composeFile} down -v`, {
        cwd: appDir,
      });
    } catch (error) {
      // Log but don't throw - cleanup is best effort
      console.warn(`Warning: Failed to teardown test database: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Wait for database to be ready with exponential backoff
   */
  async waitForDatabase(appName: string, timeout: number = 30000): Promise<void> {
    this.validateAppName(appName);

    const startTime = Date.now();
    const port = this.getTestDbPort(appName);
    const containerName = `${appName}-test-db`;

    let lastError: Error | undefined;

    while (Date.now() - startTime < timeout) {
      try {
        // Try to connect using psql inside the container
        // Use test_user credentials per spec
        await execAsync(`docker exec ${containerName} psql -U test_user -d test_db -c "SELECT 1"`, {
          timeout: 5000,
        });
        return; // Success
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        // Wait with exponential backoff
        const elapsed = Date.now() - startTime;
        const waitTime = Math.min(1000, 100 * Math.pow(2, elapsed / 1000));
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    throw new Error(
      `Database did not become ready within ${timeout}ms: ${lastError?.message || 'unknown error'}`
    );
  }

  /**
   * Run database migrations
   */
  async runMigrations(appName: string): Promise<void> {
    this.validateAppName(appName);

    const appDir = join(process.cwd(), 'apps', appName);
    const port = this.getTestDbPort(appName);
    const dbUrl = this.isCI()
      ? 'postgresql://test_user:test_password@localhost:5432/test_db'
      : `postgresql://test_user:test_password@localhost:${port}/test_db`;

    try {
      await execAsync(`npm run migrate`, {
        cwd: appDir,
        env: {
          ...process.env,
          DATABASE_URL: dbUrl,
        },
      });
    } catch (error) {
      throw new Error(
        `Failed to run migrations: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Run integration tests against test database
   */
  async runIntegrationTests(appName: string): Promise<ValidationResult> {
    this.validateAppName(appName);

    const appDir = join(process.cwd(), 'apps', appName);
    const port = this.getTestDbPort(appName);
    const dbUrl = this.isCI()
      ? 'postgresql://test_user:test_password@localhost:5432/test_db'
      : `postgresql://test_user:test_password@localhost:${port}/test_db`;

    try {
      // Try test:integration script first (added by BootstrapGenerator in Task 8)
      // Fall back to running integration tests directly if script doesn't exist
      let testCommand = 'npm run test:integration';

      try {
        // Check if test:integration script exists
        await execAsync('npm run test:integration --help', { cwd: appDir });
      } catch {
        // Script doesn't exist, use direct vitest command
        testCommand = 'npx vitest run tests/integration';
      }

      const { stdout, stderr } = await execAsync(testCommand, {
        cwd: appDir,
        env: {
          ...process.env,
          DATABASE_URL: dbUrl,
          NODE_ENV: 'test',
        },
      });

      return {
        valid: true,
        errors: [],
        warnings: [],
      };
    } catch (error) {
      const err = error as { stdout?: string; stderr?: string; message: string };
      return {
        valid: false,
        errors: [`Integration tests failed for ${appName}: ${err.stderr || err.stdout || err.message}`],
        warnings: [],
      };
    }
  }
}
