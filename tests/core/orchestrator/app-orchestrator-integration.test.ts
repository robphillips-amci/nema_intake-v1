import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AppOrchestrator } from '../../../src/core/orchestrator/AppOrchestrator';
import { IntegrationValidator } from '../../../src/core/orchestrator/validators/IntegrationValidator';
import { PreFlightValidator, PostGenerationValidator } from '../../../src/core/orchestrator/validators';
import type { OrchestratorOptions } from '../../../src/core/orchestrator/types';

describe('AppOrchestrator Integration Testing', () => {
  let orchestrator: AppOrchestrator;

  beforeEach(() => {
    orchestrator = new AppOrchestrator();

    // Mock pre-flight checks to pass
    vi.spyOn(PreFlightValidator.prototype, 'checkManifestsExist').mockReturnValue({
      valid: true,
      errors: [],
      warnings: [],
    });

    // Mock post-generation checks to pass
    vi.spyOn(PostGenerationValidator.prototype, 'checkGeneratedFiles').mockReturnValue({
      valid: true,
      errors: [],
      warnings: [],
    });

    // Mock test validation to pass by default
    vi.spyOn(PostGenerationValidator.prototype, 'runGeneratedTests').mockResolvedValue({
      valid: true,
      errors: [],
      warnings: [],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('with integration flag enabled', () => {
    it('should run integration tests after unit tests', async () => {
      const options: OrchestratorOptions = {
        appName: 'emergency-mgmt', // Use existing app
        withIntegration: true,
        withTests: true,
      };

      // Mock integration validator methods
      const setupSpy = vi.spyOn(IntegrationValidator.prototype, 'setupTestDatabase').mockResolvedValue({
        valid: true,
        errors: [],
        warnings: [],
      });
      const waitSpy = vi.spyOn(IntegrationValidator.prototype, 'waitForDatabase').mockResolvedValue();
      const migrationSpy = vi.spyOn(IntegrationValidator.prototype, 'runMigrations').mockResolvedValue();
      const testSpy = vi.spyOn(IntegrationValidator.prototype, 'runIntegrationTests').mockResolvedValue({
        valid: true,
        errors: [],
        warnings: [],
      });
      const teardownSpy = vi.spyOn(IntegrationValidator.prototype, 'teardownTestDatabase').mockResolvedValue();

      const result = await orchestrator.run(options);

      // Verify integration testing lifecycle
      expect(setupSpy).toHaveBeenCalledWith('emergency-mgmt');
      expect(waitSpy).toHaveBeenCalledWith('emergency-mgmt', 30000);
      expect(migrationSpy).toHaveBeenCalledWith('emergency-mgmt');
      expect(testSpy).toHaveBeenCalledWith('emergency-mgmt');
      expect(teardownSpy).toHaveBeenCalledWith('emergency-mgmt');

      expect(result.integrationTestsPassed).toBe(true);
    });

    it('should teardown database even if tests fail', async () => {
      const options: OrchestratorOptions = {
        appName: 'emergency-mgmt',
        withIntegration: true,
        withTests: true,
      };

      // Mock integration tests to fail
      vi.spyOn(IntegrationValidator.prototype, 'setupTestDatabase').mockResolvedValue({
        valid: true,
        errors: [],
        warnings: [],
      });
      vi.spyOn(IntegrationValidator.prototype, 'waitForDatabase').mockResolvedValue();
      vi.spyOn(IntegrationValidator.prototype, 'runMigrations').mockResolvedValue();
      vi.spyOn(IntegrationValidator.prototype, 'runIntegrationTests').mockResolvedValue({
        valid: false,
        errors: ['Integration test failure'],
        warnings: [],
      });

      const teardownSpy = vi.spyOn(IntegrationValidator.prototype, 'teardownTestDatabase').mockResolvedValue();

      await orchestrator.run(options);

      // Teardown MUST be called even on failure
      expect(teardownSpy).toHaveBeenCalledWith('emergency-mgmt');
    });

    it('should teardown database even if migration fails', async () => {
      const options: OrchestratorOptions = {
        appName: 'emergency-mgmt',
        withIntegration: true,
        withTests: true,
      };

      // Mock migration to fail
      vi.spyOn(IntegrationValidator.prototype, 'setupTestDatabase').mockResolvedValue({
        valid: true,
        errors: [],
        warnings: [],
      });
      vi.spyOn(IntegrationValidator.prototype, 'waitForDatabase').mockResolvedValue();
      vi.spyOn(IntegrationValidator.prototype, 'runMigrations').mockRejectedValue(new Error('Migration failed'));

      const teardownSpy = vi.spyOn(IntegrationValidator.prototype, 'teardownTestDatabase').mockResolvedValue();

      await orchestrator.run(options);

      // Teardown MUST be called even on exception
      expect(teardownSpy).toHaveBeenCalledWith('emergency-mgmt');
    });

    it('should skip integration tests if unit tests fail', async () => {
      const options: OrchestratorOptions = {
        appName: 'emergency-mgmt',
        withIntegration: true,
        withTests: true,
      };

      // Mock unit tests to fail
      vi.spyOn(PostGenerationValidator.prototype, 'runGeneratedTests').mockResolvedValue({
        valid: false,
        errors: ['Unit test failure'],
        warnings: [],
      });

      const setupSpy = vi.spyOn(IntegrationValidator.prototype, 'setupTestDatabase');

      const result = await orchestrator.run(options);

      // Integration should not run if unit tests fail
      expect(setupSpy).not.toHaveBeenCalled();
      expect(result.integrationTestsPassed).toBeUndefined();
    });
  });

  describe('with integration flag disabled', () => {
    it('should skip integration tests', async () => {
      const options: OrchestratorOptions = {
        appName: 'emergency-mgmt',
        withIntegration: false,
        withTests: true,
      };

      const setupSpy = vi.spyOn(IntegrationValidator.prototype, 'setupTestDatabase');

      const result = await orchestrator.run(options);

      // Integration should not run when flag is disabled
      expect(setupSpy).not.toHaveBeenCalled();
      expect(result.integrationTestsPassed).toBeUndefined();
    });
  });
});
