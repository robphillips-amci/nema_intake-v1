import { describe, it, expect, beforeEach, vi } from 'vitest';
import { IntegrationValidator } from '../../../../src/core/orchestrator/validators/IntegrationValidator.js';

vi.mock('child_process', () => ({
  exec: vi.fn(),
}));

describe('IntegrationValidator', () => {
  let validator: IntegrationValidator;

  beforeEach(() => {
    validator = new IntegrationValidator();
    vi.clearAllMocks();
  });

  describe('validateAppName', () => {
    it('should accept valid app names', async () => {
      const originalCI = process.env.CI;
      process.env.CI = 'true'; // Use CI mode to avoid docker-compose calls

      // Valid names should not throw
      await expect(validator.setupTestDatabase('emergency-mgmt')).resolves.toBeDefined();
      await expect(validator.setupTestDatabase('my-app-123')).resolves.toBeDefined();
      await expect(validator.setupTestDatabase('test')).resolves.toBeDefined();

      process.env.CI = originalCI;
    });

    it('should reject app names with uppercase letters', async () => {
      await expect(validator.setupTestDatabase('MyApp')).rejects.toThrow('Invalid app name');
    });

    it('should reject app names with special characters', async () => {
      await expect(validator.setupTestDatabase('my_app')).rejects.toThrow('Invalid app name');
      await expect(validator.setupTestDatabase('my.app')).rejects.toThrow('Invalid app name');
      await expect(validator.setupTestDatabase('my app')).rejects.toThrow('Invalid app name');
      await expect(validator.setupTestDatabase('my/app')).rejects.toThrow('Invalid app name');
    });

    it('should reject shell injection attempts', async () => {
      await expect(validator.setupTestDatabase('app; rm -rf /')).rejects.toThrow('Invalid app name');
      await expect(validator.setupTestDatabase('app && evil')).rejects.toThrow('Invalid app name');
      await expect(validator.setupTestDatabase('app | cat /etc/passwd')).rejects.toThrow('Invalid app name');
    });
  });

  describe('isCI', () => {
    it('should detect CI environment variable', () => {
      const originalCI = process.env.CI;
      process.env.CI = 'true';
      expect(validator.isCI()).toBe(true);
      process.env.CI = originalCI;
    });

    it('should detect GitHub Actions environment', () => {
      const originalGitHub = process.env.GITHUB_ACTIONS;
      process.env.GITHUB_ACTIONS = 'true';
      expect(validator.isCI()).toBe(true);
      process.env.GITHUB_ACTIONS = originalGitHub;
    });

    it('should return false when not in CI', () => {
      const originalCI = process.env.CI;
      const originalGitHub = process.env.GITHUB_ACTIONS;
      delete process.env.CI;
      delete process.env.GITHUB_ACTIONS;
      expect(validator.isCI()).toBe(false);
      process.env.CI = originalCI;
      process.env.GITHUB_ACTIONS = originalGitHub;
    });
  });

  describe('getTestDbPort', () => {
    it('should return consistent port for same app name', () => {
      const port1 = validator.getTestDbPort('emergency-mgmt');
      const port2 = validator.getTestDbPort('emergency-mgmt');
      expect(port1).toBe(port2);
    });

    it('should return different ports for different app names', () => {
      const port1 = validator.getTestDbPort('emergency-mgmt');
      const port2 = validator.getTestDbPort('other-app');
      expect(port1).not.toBe(port2);
    });

    it('should return port in valid range (5432-5531)', () => {
      const port = validator.getTestDbPort('emergency-mgmt');
      expect(port).toBeGreaterThanOrEqual(5432);
      expect(port).toBeLessThan(5532);
    });
  });

  describe('setupTestDatabase', () => {
    it('should skip setup in CI and return valid result', async () => {
      const originalCI = process.env.CI;
      process.env.CI = 'true';

      const result = await validator.setupTestDatabase('emergency-mgmt');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toContain('CI database');

      process.env.CI = originalCI;
    });

    it('should start docker-compose in local environment', async () => {
      const originalCI = process.env.CI;
      delete process.env.CI;
      delete process.env.GITHUB_ACTIONS;

      const { exec } = await import('child_process');
      const mockExec = vi.mocked(exec);
      mockExec.mockImplementation((cmd, opts, callback) => {
        if (callback) callback(null, { stdout: '', stderr: '' } as any);
        return {} as any;
      });

      const result = await validator.setupTestDatabase('emergency-mgmt');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);

      process.env.CI = originalCI;
    });

    it('should return validation error on docker-compose failure', async () => {
      const originalCI = process.env.CI;
      delete process.env.CI;
      delete process.env.GITHUB_ACTIONS;

      const { exec } = await import('child_process');
      const mockExec = vi.mocked(exec);
      mockExec.mockImplementation((cmd, opts, callback) => {
        if (callback) callback(new Error('Docker not running'), { stdout: '', stderr: '' } as any);
        return {} as any;
      });

      const result = await validator.setupTestDatabase('emergency-mgmt');

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Failed to start test database');

      process.env.CI = originalCI;
    });
  });

  describe('teardownTestDatabase', () => {
    it('should skip teardown in CI', async () => {
      const originalCI = process.env.CI;
      process.env.CI = 'true';

      await expect(validator.teardownTestDatabase('emergency-mgmt')).resolves.toBeUndefined();

      process.env.CI = originalCI;
    });

    it('should run docker-compose down in local environment', async () => {
      const originalCI = process.env.CI;
      delete process.env.CI;
      delete process.env.GITHUB_ACTIONS;

      const { exec } = await import('child_process');
      const mockExec = vi.mocked(exec);
      mockExec.mockImplementation((cmd, opts, callback) => {
        if (callback) callback(null, { stdout: '', stderr: '' } as any);
        return {} as any;
      });

      await expect(validator.teardownTestDatabase('emergency-mgmt')).resolves.toBeUndefined();

      process.env.CI = originalCI;
    });

    it('should not throw on teardown failure', async () => {
      const originalCI = process.env.CI;
      delete process.env.CI;
      delete process.env.GITHUB_ACTIONS;

      const { exec } = await import('child_process');
      const mockExec = vi.mocked(exec);
      mockExec.mockImplementation((cmd, opts, callback) => {
        if (callback) callback(new Error('Container not found'), { stdout: '', stderr: '' } as any);
        return {} as any;
      });

      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      await expect(validator.teardownTestDatabase('emergency-mgmt')).resolves.toBeUndefined();
      expect(consoleWarnSpy).toHaveBeenCalled();

      consoleWarnSpy.mockRestore();
      process.env.CI = originalCI;
    });

    it('should reject invalid app names in teardown', async () => {
      await expect(validator.teardownTestDatabase('MyApp')).rejects.toThrow('Invalid app name');
    });
  });
});
