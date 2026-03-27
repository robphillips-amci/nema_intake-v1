import { describe, it, expect } from 'vitest';
import { BootstrapGenerator } from '../../../src/generation/generators/bootstrap/BootstrapGenerator.js';
import type { EntityManifest } from '../../../src/generation/types/manifest.js';

describe('BootstrapGenerator', () => {
  it('should initialize with app name and manifests array', () => {
    const manifests: EntityManifest[] = [];
    const generator = new BootstrapGenerator('test-app', manifests);
    expect(generator).toBeDefined();
  });

  it('should generate start.ts with unified server', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const startFile = files.find(f => f.filename === 'start.ts');

    expect(startFile).toBeDefined();
    expect(startFile?.content).toContain('createApp');
    expect(startFile?.content).toContain('runMigrations');
    expect(startFile?.content).toContain('vite');
  });

  it('should generate server.ts with dynamic route loading', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const serverFile = files.find(f => f.filename === 'server.ts');

    expect(serverFile).toBeDefined();
    expect(serverFile?.content).toContain('createApp');
    expect(serverFile?.content).toContain('readdirSync');
    expect(serverFile?.content).toContain('generated/api/routes');
  });

  it('should generate migrate.ts with dynamic migration loading', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const migrateFile = files.find(f => f.filename === 'migrate.ts');

    expect(migrateFile).toBeDefined();
    expect(migrateFile?.content).toContain('runMigrations');
    expect(migrateFile?.content).toContain('readdirSync');
    expect(migrateFile?.content).toContain('generated/api/migrations');
  });

  it('should generate database.ts with connection pool', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const dbFile = files.find(f => f.filename === 'database.ts');

    expect(dbFile).toBeDefined();
    expect(dbFile?.content).toContain('createPool');
    expect(dbFile?.content).toContain('@cohesive/db');
  });

  it('should generate middleware.ts with error handling', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const middlewareFile = files.find(f => f.filename === 'middleware.ts');

    expect(middlewareFile).toBeDefined();
    expect(middlewareFile?.content).toContain('errorHandler');
    expect(middlewareFile?.content).toContain('requestContextMiddleware');
  });

  it('should generate hooks.ts with hook registry', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();
    const hooksFile = files.find(f => f.filename === 'hooks.ts');

    expect(hooksFile).toBeDefined();
    expect(hooksFile?.content).toContain('loadHooks');
  });

  it('should generate vitest config with co-located test paths', () => {
    const manifests: EntityManifest[] = [];
    const generator = new BootstrapGenerator('test-app', manifests);
    const files = generator.generateRuntimeFiles();
    const vitestConfig = files.find(f => f.filename === 'vitest.config.ts');

    expect(vitestConfig).toBeDefined();
    expect(vitestConfig?.content).toContain("config({ path: './generated/tests-shared/.env' })");
    expect(vitestConfig?.content).toContain("globalSetup: './generated/tests-shared/global-setup.ts'");
    expect(vitestConfig?.content).toContain("'generated/api/tests/**/*.test.ts'");
    expect(vitestConfig?.content).toContain("'generated/web/tests/**/*.test.ts'");
    expect(vitestConfig?.content).toContain("'custom/tests/**/*.test.ts'");
  });

  it('should generate package.json with domain-specific test scripts', () => {
    const manifests: EntityManifest[] = [];
    const generator = new BootstrapGenerator('test-app', manifests);
    const files = generator.generateRuntimeFiles();
    const packageJson = files.find(f => f.filename === 'package.json');

    expect(packageJson).toBeDefined();

    const pkg = JSON.parse(packageJson?.content || '{}');

    // Check base test script
    expect(pkg.scripts.test).toBe('vitest');

    // Check unit test script (excludes integration tests)
    expect(pkg.scripts['test:unit']).toBe('vitest run --exclude "**/*.integration.test.ts"');

    // Check integration test script
    expect(pkg.scripts['test:integration']).toBe("vitest run '**/*.integration.test.ts'");

    // Check coverage script
    expect(pkg.scripts['test:coverage']).toBe('vitest run --coverage');

    // Domain-specific commands (test:api, test:ui) removed due to vitest limitations
    expect(pkg.scripts['test:api']).toBeUndefined();
    expect(pkg.scripts['test:ui']).toBeUndefined();
    expect(pkg.scripts['test:custom']).toBeUndefined();
  });

  it('should NOT create files in old test directory structure', () => {
    const manifests: EntityManifest[] = [];
    const generator = new BootstrapGenerator('test-app', manifests);
    const files = generator.generateRuntimeFiles();

    // Verify no files start with old test directory paths
    const oldTestDirs = [
      'tests/unit/',
      'tests/integration/',
      'tests/factories/',
      'tests/helpers/'
    ];

    for (const dir of oldTestDirs) {
      const filesInOldDir = files.filter(f => f.filename.startsWith(dir));
      expect(filesInOldDir.length).toBe(0);
    }

    // Verify all generated files have valid paths
    const validPrefixes = [
      'start.ts',
      'server.ts',
      'migrate.ts',
      'database.ts',
      'middleware.ts',
      'repositories.ts',
      'hooks.ts',
      'docker-compose.test.yml',
      'vitest.config.ts',
      'package.json'
    ];

    for (const file of files) {
      const hasValidPrefix = validPrefixes.some(prefix => file.filename === prefix);
      expect(hasValidPrefix).toBe(true);
    }
  });
});
