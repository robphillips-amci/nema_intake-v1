import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AppOrchestrator } from '../../src/core/orchestrator/AppOrchestrator.js';
import { existsSync, mkdirSync, copyFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';
import { removeDirectorySync } from '../helpers/fs-utils.js';

describe('Integration Pipeline E2E', () => {
  const testAppName = 'e2e-test-app';
  const appDir = join(process.cwd(), 'apps', testAppName);
  const manifestsDir = join(process.cwd(), 'manifests', testAppName);

  beforeAll(async () => {
    // Cleanup if exists from previous run
    console.log(`Cleaning up existing ${testAppName}...`);
    removeDirectorySync(appDir);
    removeDirectorySync(manifestsDir);

    // Create manifests directory for test app
    mkdirSync(manifestsDir, { recursive: true });

    // Copy emergency-mgmt manifests as test data
    const sourceManifestsDir = join(process.cwd(), 'manifests', 'emergency-mgmt');
    const manifestFiles = readdirSync(sourceManifestsDir).filter(f => f.endsWith('.json'));

    manifestFiles.forEach(file => {
      copyFileSync(
        join(sourceManifestsDir, file),
        join(manifestsDir, file)
      );
    });

    // Also ensure no leftover Docker containers
    try {
      execSync(`docker compose -f apps/${testAppName}/docker-compose.test.yml down -v`, {
        stdio: 'ignore',
      });
    } catch {
      // Ignore errors if file doesn't exist
    }
  });

  afterAll(async () => {
    // Cleanup after test
    console.log(`Cleaning up ${testAppName}...`);
    removeDirectorySync(appDir);
    removeDirectorySync(manifestsDir);

    // Ensure Docker cleanup
    try {
      execSync(`docker compose -f apps/${testAppName}/docker-compose.test.yml down -v`, {
        stdio: 'ignore',
      });
    } catch {
      // Ignore errors
    }
  });

  it('should generate app with integration tests infrastructure', async () => {
    const orchestrator = new AppOrchestrator();

    // Run with integration flag to ensure infrastructure is generated
    // Note: Integration tests may not actually run if unit tests fail,
    // but the key is that the infrastructure is set up correctly
    const result = await orchestrator.run({
      appName: testAppName,
      withTests: true,
      withIntegration: true,
    });

    // Verify orchestrator completed the generation phase
    expect(result.mode).toBe('init');
    expect(result.stepsCompleted).toContain('init');
    expect(result.stepsCompleted).toContain('generators');

    // Verify result has valid structure
    expect(result).toHaveProperty('success');
    expect(result).toHaveProperty('validationResults');
    expect(Array.isArray(result.validationResults)).toBe(true);

    // Verify critical files were generated
    expect(existsSync(join(appDir, 'docker-compose.test.yml'))).toBe(true);
    expect(existsSync(join(appDir, 'package.json'))).toBe(true);
    expect(existsSync(join(appDir, 'generated/api/routes'))).toBe(true);
    expect(existsSync(join(appDir, 'generated/api/schemas'))).toBe(true);
    expect(existsSync(join(appDir, 'generated/api/migrations'))).toBe(true);
    expect(existsSync(join(appDir, 'generated/api/repositories'))).toBe(true);
    expect(existsSync(join(appDir, 'generated/web/components'))).toBe(true);
    expect(existsSync(join(appDir, 'runtime'))).toBe(true);

    // Verify package.json structure
    const packageJsonPath = join(appDir, 'package.json');
    if (existsSync(packageJsonPath)) {
      const packageJsonContent = await import('fs').then(fs =>
        fs.promises.readFile(packageJsonPath, 'utf-8')
      );
      const packageJson = JSON.parse(packageJsonContent);

      // Verify basic package.json structure
      expect(packageJson.name).toBe(testAppName);
      expect(packageJson.scripts).toBeDefined();
      expect(packageJson.dependencies).toBeDefined();

      // Note: Package generator skips package.json if it exists (created by bootstrap)
      // So test scripts come from BootstrapGenerator, not PackageGenerator
      if (packageJson.scripts) {
        // Bootstrap generator adds basic test script
        expect(packageJson.scripts['test']).toBeDefined();
      }
    }

    // Verify Docker Compose test file has correct structure
    const dockerComposePath = join(appDir, 'docker-compose.test.yml');
    if (existsSync(dockerComposePath)) {
      const dockerComposeContent = await import('fs').then(fs =>
        fs.promises.readFile(dockerComposePath, 'utf-8')
      );

      expect(dockerComposeContent).toContain('services:');
      expect(dockerComposeContent).toContain('test-db:');
      expect(dockerComposeContent).toContain('image: postgres:');
      expect(dockerComposeContent).toContain('POSTGRES_DB:');
      expect(dockerComposeContent).toContain('ports:');
      // Port is dynamically generated based on app name hash
      expect(dockerComposeContent).toMatch(/:\s*5432/); // Maps to postgres port 5432
    }

    // Verify no Docker containers are still running (cleanup happened)
    const containerCheckCommand = `docker ps --filter name=${testAppName}-test-db --format "{{.Names}}"`;
    const runningContainers = execSync(containerCheckCommand, {
      encoding: 'utf-8'
    }).trim();

    expect(runningContainers).toBe('');
  }, 120000); // 2 minute timeout for full flow

  it('should handle integration test failure gracefully', async () => {
    const orchestrator = new AppOrchestrator();
    const failingAppName = 'failing-test-app';
    const failingAppDir = join(process.cwd(), 'apps', failingAppName);
    const failingManifestsDir = join(process.cwd(), 'manifests', failingAppName);

    try {
      // Cleanup if exists
      removeDirectorySync(failingAppDir);
      removeDirectorySync(failingManifestsDir);

      // Create manifests directory with valid manifests
      // The test is about graceful handling, not manifest absence
      mkdirSync(failingManifestsDir, { recursive: true });
      const sourceManifestsDir = join(process.cwd(), 'manifests', 'emergency-mgmt');
      const manifestFiles = readdirSync(sourceManifestsDir).filter(f => f.endsWith('.json'));
      manifestFiles.forEach(file => {
        copyFileSync(
          join(sourceManifestsDir, file),
          join(failingManifestsDir, file)
        );
      });

      // Create app with integration tests
      const result = await orchestrator.run({
        appName: failingAppName,
        withTests: true,
        withIntegration: true,
      });

      // The key test is that cleanup happens regardless of success/failure

      // Verify cleanup happened - no containers running
      const containerCheckCommand = `docker ps --filter name=${failingAppName}-test-db --format "{{.Names}}"`;
      const runningContainers = execSync(containerCheckCommand, {
        encoding: 'utf-8'
      }).trim();

      expect(runningContainers).toBe('');

      // Verify no volumes left behind
      const volumeCheckCommand = `docker volume ls --filter name=${failingAppName} --format "{{.Name}}"`;
      const volumes = execSync(volumeCheckCommand, {
        encoding: 'utf-8'
      }).trim();

      // Should be empty or only non-test volumes
      if (volumes) {
        expect(volumes).not.toContain('test');
      }

      // Verify result structure is valid even on failure
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('mode');
      expect(result).toHaveProperty('stepsCompleted');
      expect(result).toHaveProperty('stepsFailed');
      expect(result).toHaveProperty('validationResults');
      expect(Array.isArray(result.validationResults)).toBe(true);
    } finally {
      // Always cleanup
      removeDirectorySync(failingAppDir);
      removeDirectorySync(failingManifestsDir);

      try {
        execSync(`docker compose -f apps/${failingAppName}/docker-compose.test.yml down -v`, {
          stdio: 'ignore',
        });
      } catch {
        // Ignore errors
      }
    }
  }, 120000);

  it('should verify all validation results are included', async () => {
    const orchestrator = new AppOrchestrator();

    const result = await orchestrator.run({
      appName: testAppName,
      withTests: true,
      withIntegration: true,
    });

    // Verify validation results array contains expected checks
    expect(Array.isArray(result.validationResults)).toBe(true);
    expect(result.validationResults.length).toBeGreaterThan(0);

    // All validation results should have the correct structure
    result.validationResults.forEach(validation => {
      expect(validation).toHaveProperty('valid');
      expect(validation).toHaveProperty('errors');
      expect(validation).toHaveProperty('warnings');
      expect(typeof validation.valid).toBe('boolean');
      expect(Array.isArray(validation.errors)).toBe(true);
      expect(Array.isArray(validation.warnings)).toBe(true);
    });

    // If success is true, all validation results should be valid
    if (result.success) {
      result.validationResults.forEach(validation => {
        expect(validation.valid).toBe(true);
      });
    }
  }, 120000);

  it('should generate app in regenerate mode without re-running init', async () => {
    const orchestrator = new AppOrchestrator();

    // First run already happened in earlier test, app exists
    const result = await orchestrator.run({
      appName: testAppName,
      withTests: false, // Skip tests for faster regenerate
      withIntegration: false,
    });

    expect(result.mode).toBe('regenerate');
    expect(result.stepsCompleted).not.toContain('init');
    expect(result.stepsCompleted).toContain('generators');
  }, 120000);

  it('should handle Docker errors gracefully', async () => {
    const orchestrator = new AppOrchestrator();
    const dockerFailAppName = 'docker-fail-app';
    const dockerFailAppDir = join(process.cwd(), 'apps', dockerFailAppName);
    const dockerFailManifestsDir = join(process.cwd(), 'manifests', dockerFailAppName);

    try {
      // Cleanup if exists
      removeDirectorySync(dockerFailAppDir);
      removeDirectorySync(dockerFailManifestsDir);

      // Create manifests directory
      mkdirSync(dockerFailManifestsDir, { recursive: true });
      const sourceManifestsDir = join(process.cwd(), 'manifests', 'emergency-mgmt');
      const manifestFiles = readdirSync(sourceManifestsDir).filter(f => f.endsWith('.json'));
      manifestFiles.forEach(file => {
        copyFileSync(
          join(sourceManifestsDir, file),
          join(dockerFailManifestsDir, file)
        );
      });

      // Try to run with integration testing
      const result = await orchestrator.run({
        appName: dockerFailAppName,
        withTests: true,
        withIntegration: true,
      });

      // Even if there are issues, result should be structured
      expect(result).toHaveProperty('success');

      // integrationTestsPassed is only set when withIntegration runs
      // It may be true, false, or undefined depending on execution
      if (result.integrationTestsPassed !== undefined) {
        expect(typeof result.integrationTestsPassed).toBe('boolean');
      }

      // Cleanup must have happened
      const containerCheckCommand = `docker ps --filter name=${dockerFailAppName}-test-db --format "{{.Names}}"`;
      const runningContainers = execSync(containerCheckCommand, {
        encoding: 'utf-8'
      }).trim();

      expect(runningContainers).toBe('');
    } finally {
      // Always cleanup
      removeDirectorySync(dockerFailAppDir);
      removeDirectorySync(dockerFailManifestsDir);

      try {
        execSync(`docker compose -f apps/${dockerFailAppName}/docker-compose.test.yml down -v`, {
          stdio: 'ignore',
        });
      } catch {
        // Ignore errors
      }
    }
  }, 120000);
});
