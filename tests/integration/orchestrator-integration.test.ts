import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'child_process';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { removeDirectorySync } from '../helpers/fs-utils.js';

describe('App Orchestrator Integration', () => {
  const testAppName = 'integration-test-app';
  const testAppDir = join(process.cwd(), 'apps', testAppName);
  const testManifestsDir = join(process.cwd(), 'manifests', testAppName);

  beforeAll(() => {
    // Clean up any leftover state from previous test runs
    removeDirectorySync(testAppDir);
    removeDirectorySync(testManifestsDir);

    // Create test manifests
    mkdirSync(testManifestsDir, { recursive: true });

    writeFileSync(
      join(testManifestsDir, 'TestItem.json'),
      JSON.stringify({
        entity: 'TestItem',
        namespace: testAppName,
        fields: [
          { name: 'title', type: 'string', required: true },
          { name: 'status', type: 'enum', values: ['draft', 'active'], required: true },
        ],
        capabilities: ['audit'],
      })
    );
  });

  afterAll(() => {
    // Clean up
    removeDirectorySync(testAppDir);
    removeDirectorySync(testManifestsDir);
  });

  it('should successfully generate a new app from manifests', () => {
    // Run generate:app command
    execSync(`npm run generate:app ${testAppName}`, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    // Verify app structure was created
    expect(existsSync(testAppDir)).toBe(true);
    expect(existsSync(join(testAppDir, 'package.json'))).toBe(true);
    expect(existsSync(join(testAppDir, 'runtime'))).toBe(true);
    expect(existsSync(join(testAppDir, 'custom'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated'))).toBe(true);

    // Verify generated files exist (using TestItem entity)
    expect(existsSync(join(testAppDir, 'generated/api/openapi/testitems.yaml'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/schemas/TestItem.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/routes/testitems.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/repositories/TestItemRepository.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/migrations/create_testitems.sql'))).toBe(true);

    // Verify UI files exist
    expect(existsSync(join(testAppDir, 'generated/web/composables/useTestitems.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/web/router/index.ts'))).toBe(true);
  }, 120000); // 2 minute timeout for full generation

  it('should successfully regenerate when run again', () => {
    // Run generate:app command again (regenerate mode)
    execSync(`npm run generate:app ${testAppName}`, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    // Verify files still exist (regenerated)
    expect(existsSync(join(testAppDir, 'generated/api/openapi/testitems.yaml'))).toBe(true);
  }, 120000);
});
