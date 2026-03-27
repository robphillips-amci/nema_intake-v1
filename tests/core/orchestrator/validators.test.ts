import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PreFlightValidator, PostGenerationValidator, ReadinessValidator } from '../../../src/core/orchestrator/validators.js';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { removeDirectorySync, ensureDirectorySync } from '../../helpers/fs-utils.js';

describe('PreFlightValidator', () => {
  const testAppName = 'preflight-test-app';
  const testManifestsDir = join(process.cwd(), 'manifests', testAppName);

  beforeEach(() => {
    // Create test manifests directory
    mkdirSync(testManifestsDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up
    removeDirectorySync(testManifestsDir);
  });

  describe('checkManifestsExist', () => {
    it('should pass when manifests directory exists with JSON files', () => {
      // Create test manifest
      writeFileSync(
        join(testManifestsDir, 'Entity.json'),
        JSON.stringify({ entity: 'Entity', namespace: testAppName, fields: [], capabilities: [] })
      );

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist(testAppName);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when manifests directory does not exist', () => {
      removeDirectorySync(testManifestsDir);

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(`No manifests found for app '${testAppName}'`);
    });

    it('should fail when manifests directory is empty', () => {
      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(`No manifests found for app '${testAppName}'`);
    });

    it('should fail when manifest JSON is invalid', () => {
      writeFileSync(join(testManifestsDir, 'Invalid.json'), 'not valid json');

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Invalid JSON'))).toBe(true);
    });
  });

  describe('checkAppStructure', () => {
    const testAppDir = join(process.cwd(), 'apps', testAppName);

    beforeEach(() => {
      mkdirSync(testAppDir, { recursive: true });
    });

    afterEach(() => {
      removeDirectorySync(testAppDir);
    });

    it('should pass when app structure is intact', () => {
      // Create required directories
      mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
      mkdirSync(join(testAppDir, 'custom'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });
      writeFileSync(join(testAppDir, 'package.json'), `{"name":"${testAppName}"}`);

      const validator = new PreFlightValidator();
      const result = validator.checkAppStructure(testAppName);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when runtime directory missing', () => {
      mkdirSync(join(testAppDir, 'custom'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });
      writeFileSync(join(testAppDir, 'package.json'), `{"name":"${testAppName}"}`);

      const validator = new PreFlightValidator();
      const result = validator.checkAppStructure(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(`Missing directory: apps/${testAppName}/runtime/`);
    });

    it('should fail when package.json missing', () => {
      mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
      mkdirSync(join(testAppDir, 'custom'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });

      const validator = new PreFlightValidator();
      const result = validator.checkAppStructure(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(`Missing file: apps/${testAppName}/package.json`);
    });

    it('should warn when node_modules missing', () => {
      mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
      mkdirSync(join(testAppDir, 'custom'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });
      writeFileSync(join(testAppDir, 'package.json'), `{"name":"${testAppName}"}`);

      const validator = new PreFlightValidator();
      const result = validator.checkAppStructure(testAppName);

      expect(result.valid).toBe(true);
      expect(result.warnings).toContain(`node_modules not found - run npm install in apps/${testAppName}`);
    });
  });
});

describe('PostGenerationValidator', () => {
  const testAppName = 'validators-test-app';
  const testAppDir = join(process.cwd(), 'apps', testAppName);
  const testManifestsDir = join(process.cwd(), 'manifests', testAppName);

  beforeEach(() => {
    // Clean up first to ensure fresh state
    removeDirectorySync(testAppDir);
    removeDirectorySync(testManifestsDir);

    // Then create fresh directories
    ensureDirectorySync(testManifestsDir);
    ensureDirectorySync(testAppDir);
  });

  afterEach(() => {
    removeDirectorySync(testAppDir);
    removeDirectorySync(testManifestsDir);
  });

  describe('checkGeneratedFiles', () => {
    it('should pass when all expected files exist', () => {
      // Create manifests
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: testAppName, fields: [], capabilities: [] })
      );
      writeFileSync(
        join(testManifestsDir, 'Task.json'),
        JSON.stringify({ entity: 'Task', namespace: testAppName, fields: [], capabilities: [] })
      );

      // Create all expected generated files
      const generatedDirs = [
        'generated/api/openapi',
        'generated/api/schemas',
        'generated/api/routes',
        'generated/api/repositories',
        'generated/api/migrations',
        'generated/web/components/users',
        'generated/web/components/tasks',
        'generated/web/composables',
        'generated/web/router',
        'generated/web/types',
        'tests/factories',
        'tests/repositories',
        'tests/ui',
      ];

      for (const dir of generatedDirs) {
        mkdirSync(join(testAppDir, dir), { recursive: true });
      }

      // Create entity-specific files (matching actual generator output)
      // OpenAPI/Routes: plural lowercase (users.yaml, tasks.ts)
      writeFileSync(join(testAppDir, 'generated/api/openapi/users.yaml'), '');
      writeFileSync(join(testAppDir, 'generated/api/openapi/tasks.yaml'), '');
      writeFileSync(join(testAppDir, 'generated/api/routes/users.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/routes/tasks.ts'), '');

      // Schemas: singular capitalized (User.ts, Task.ts)
      writeFileSync(join(testAppDir, 'generated/api/schemas/User.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/schemas/Task.ts'), '');

      // Repositories: singular capitalized + Repository suffix
      writeFileSync(join(testAppDir, 'generated/api/repositories/UserRepository.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/repositories/TaskRepository.ts'), '');

      // Migrations: create_ prefix + plural lowercase
      writeFileSync(join(testAppDir, 'generated/api/migrations/create_users.sql'), '');
      writeFileSync(join(testAppDir, 'generated/api/migrations/create_tasks.sql'), '');

      // Composables: use{Entity}s.ts format
      writeFileSync(join(testAppDir, 'generated/web/composables/useUsers.ts'), '');
      writeFileSync(join(testAppDir, 'generated/web/composables/useTasks.ts'), '');

      // Create shared files
      writeFileSync(join(testAppDir, 'generated/web/router/index.ts'), '');
      writeFileSync(join(testAppDir, 'generated/web/types/api-types.ts'), '');

      const validator = new PostGenerationValidator();
      const result = validator.checkGeneratedFiles(testAppName);

      if (!result.valid) {
        console.log('Validation errors:', result.errors);
        console.log('Validation warnings:', result.warnings);
      }

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when API files missing', () => {
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: testAppName, fields: [], capabilities: [] })
      );

      const validator = new PostGenerationValidator();
      const result = validator.checkGeneratedFiles(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Missing API files'))).toBe(true);
    });

    it('should fail when UI files missing', () => {
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: testAppName, fields: [], capabilities: [] })
      );

      // Create API files but not UI files
      mkdirSync(join(testAppDir, 'generated/api/openapi'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated/api/schemas'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated/api/routes'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated/api/repositories'), { recursive: true });
      mkdirSync(join(testAppDir, 'generated/api/migrations'), { recursive: true });

      writeFileSync(join(testAppDir, 'generated/api/openapi/user.yaml'), '');
      writeFileSync(join(testAppDir, 'generated/api/schemas/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/routes/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/repositories/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/migrations/user.sql'), '');

      const validator = new PostGenerationValidator();
      const result = validator.checkGeneratedFiles(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Missing UI files'))).toBe(true);
    });
  });

  describe('runGeneratedTests', () => {
    it('should pass when tests run successfully', async () => {
      // This is integration test that requires real app
      // For now, test that method exists and returns correct structure
      const validator = new PostGenerationValidator();
      const result = await validator.runGeneratedTests('nonexistent-app');

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('errors');
      expect(result).toHaveProperty('warnings');
    });
  });
});

describe('ReadinessValidator', () => {
  const testAppName = 'readiness-test-app';
  const testAppDir = join(process.cwd(), 'apps', testAppName);

  beforeEach(() => {
    ensureDirectorySync(testAppDir);
  });

  afterEach(() => {
    removeDirectorySync(testAppDir);
  });

  describe('checkCanBuild', () => {
    it('should pass when TypeScript compiles', () => {
      // Create minimal tsconfig.json
      mkdirSync(testAppDir, { recursive: true });
      writeFileSync(
        join(testAppDir, 'tsconfig.json'),
        JSON.stringify({ compilerOptions: { noEmit: true } })
      );

      // Create package.json with build script
      writeFileSync(
        join(testAppDir, 'package.json'),
        JSON.stringify({
          name: testAppName,
          scripts: { build: 'tsc --noEmit' }
        })
      );

      // Create simple TypeScript file
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });
      writeFileSync(join(testAppDir, 'generated/test.ts'), 'export const x = 1;');

      const validator = new ReadinessValidator();
      const result = validator.checkCanBuild(testAppName);

      expect(result.valid).toBe(true);
    });

    it('should warn when tsconfig.json missing', () => {
      const validator = new ReadinessValidator();
      const result = validator.checkCanBuild(testAppName);

      expect(result.valid).toBe(true);
      expect(result.warnings.some(w => w.includes('tsconfig.json not found'))).toBe(true);
    });
  });

  describe('checkCanMigrate', () => {
    it('should pass when SQL files are valid', () => {
      mkdirSync(join(testAppDir, 'generated/api/migrations'), { recursive: true });
      writeFileSync(
        join(testAppDir, 'generated/api/migrations/user.sql'),
        'CREATE TABLE users (id UUID PRIMARY KEY);'
      );

      const validator = new ReadinessValidator();
      const result = validator.checkCanMigrate(testAppName);

      expect(result.valid).toBe(true);
    });

    it('should fail when SQL has syntax errors', () => {
      mkdirSync(join(testAppDir, 'generated/api/migrations'), { recursive: true });
      writeFileSync(
        join(testAppDir, 'generated/api/migrations/user.sql'),
        'CREATE TABLEX users (id UUID);'  // Invalid SQL
      );

      const validator = new ReadinessValidator();
      const result = validator.checkCanMigrate(testAppName);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Invalid SQL'))).toBe(true);
    });
  });
});
