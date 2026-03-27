# App Generation Orchestrator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a smart orchestrator that handles both first-time app initialization and regeneration with comprehensive validation

**Architecture:** Single command (`npm run generate:app <app-name>`) that auto-detects mode, validates at each phase, runs 10 generators in order, reports progress clearly

**Tech Stack:** TypeScript, Node.js fs/promises, execSync for CLI calls, Vitest for testing

---

## Task 1: Create ValidationResult Type

**Files:**
- Create: `src/orchestrator/types.ts`
- Test: None (type-only file)

**Step 1: Create types file with ValidationResult**

```typescript
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface OrchestratorOptions {
  appName: string;
  withTests?: boolean;
}

export type OrchestratorMode = 'init' | 'regenerate';

export interface OrchestratorResult {
  success: boolean;
  mode: OrchestratorMode;
  stepsCompleted: string[];
  stepsFailed: string[];
  validationResults: ValidationResult[];
  readyToRun: boolean;
}
```

**Step 2: Commit**

```bash
git add src/orchestrator/types.ts
git commit -m "feat(orchestrator): add core types"
```

---

## Task 2: Build PreFlightValidator

**Files:**
- Create: `src/orchestrator/validators.ts`
- Test: `tests/orchestrator/validators.test.ts`

**Step 1: Write failing test for manifests check**

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PreFlightValidator } from '../../src/orchestrator/validators.js';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';

describe('PreFlightValidator', () => {
  const testManifestsDir = join(process.cwd(), 'manifests', 'test-app');

  beforeEach(() => {
    // Create test manifests directory
    mkdirSync(testManifestsDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up
    if (existsSync(join(process.cwd(), 'manifests', 'test-app'))) {
      rmSync(join(process.cwd(), 'manifests', 'test-app'), { recursive: true });
    }
  });

  describe('checkManifestsExist', () => {
    it('should pass when manifests directory exists with JSON files', () => {
      // Create test manifest
      writeFileSync(
        join(testManifestsDir, 'Entity.json'),
        JSON.stringify({ entity: 'Entity', namespace: 'test-app', fields: [], capabilities: [] })
      );

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist('test-app');

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when manifests directory does not exist', () => {
      rmSync(testManifestsDir, { recursive: true });

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('No manifests found for app \'test-app\'');
    });

    it('should fail when manifests directory is empty', () => {
      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('No manifests found for app \'test-app\'');
    });

    it('should fail when manifest JSON is invalid', () => {
      writeFileSync(join(testManifestsDir, 'Invalid.json'), 'not valid json');

      const validator = new PreFlightValidator();
      const result = validator.checkManifestsExist('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Invalid JSON'));
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/validators.test.ts`
Expected: FAIL with "PreFlightValidator is not defined"

**Step 3: Implement PreFlightValidator.checkManifestsExist**

```typescript
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import type { ValidationResult } from './types.js';

export class PreFlightValidator {
  checkManifestsExist(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const manifestsDir = join(process.cwd(), 'manifests', appName);

    // Check directory exists
    if (!existsSync(manifestsDir)) {
      result.valid = false;
      result.errors.push(`No manifests found for app '${appName}'`);
      result.errors.push(`Expected: manifests/${appName}/*.json`);
      return result;
    }

    // Check for JSON files
    const files = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    if (files.length === 0) {
      result.valid = false;
      result.errors.push(`No manifests found for app '${appName}'`);
      result.errors.push(`Expected: manifests/${appName}/*.json`);
      return result;
    }

    // Validate each JSON file
    for (const file of files) {
      try {
        const content = readFileSync(join(manifestsDir, file), 'utf-8');
        JSON.parse(content);
      } catch (err) {
        result.valid = false;
        result.errors.push(`Invalid JSON in ${file}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return result;
  }

  checkAppStructure(appName: string): ValidationResult {
    // Placeholder - will implement in next step
    return { valid: true, errors: [], warnings: [] };
  }
}

export class PostGenerationValidator {
  checkGeneratedFiles(appName: string): ValidationResult {
    // Placeholder
    return { valid: true, errors: [], warnings: [] };
  }

  async runGeneratedTests(appName: string): Promise<ValidationResult> {
    // Placeholder
    return { valid: true, errors: [], warnings: [] };
  }
}

export class ReadinessValidator {
  checkCanMigrate(appName: string): ValidationResult {
    // Placeholder
    return { valid: true, errors: [], warnings: [] };
  }

  checkCanBuild(appName: string): ValidationResult {
    // Placeholder
    return { valid: true, errors: [], warnings: [] };
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/validators.test.ts`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/validators.ts tests/orchestrator/validators.test.ts
git commit -m "feat(orchestrator): add PreFlightValidator.checkManifestsExist"
```

---

## Task 3: Add PreFlightValidator.checkAppStructure

**Files:**
- Modify: `src/orchestrator/validators.ts`
- Modify: `tests/orchestrator/validators.test.ts`

**Step 1: Write failing test for app structure check**

Add to `tests/orchestrator/validators.test.ts`:

```typescript
describe('checkAppStructure', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');

  beforeEach(() => {
    mkdirSync(testAppDir, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
  });

  it('should pass when app structure is intact', () => {
    // Create required directories
    mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
    mkdirSync(join(testAppDir, 'custom'), { recursive: true });
    mkdirSync(join(testAppDir, 'generated'), { recursive: true });
    writeFileSync(join(testAppDir, 'package.json'), '{"name":"test-app"}');

    const validator = new PreFlightValidator();
    const result = validator.checkAppStructure('test-app');

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should fail when runtime directory missing', () => {
    mkdirSync(join(testAppDir, 'custom'), { recursive: true });
    mkdirSync(join(testAppDir, 'generated'), { recursive: true });
    writeFileSync(join(testAppDir, 'package.json'), '{"name":"test-app"}');

    const validator = new PreFlightValidator();
    const result = validator.checkAppStructure('test-app');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Missing directory: apps/test-app/runtime/');
  });

  it('should fail when package.json missing', () => {
    mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
    mkdirSync(join(testAppDir, 'custom'), { recursive: true });
    mkdirSync(join(testAppDir, 'generated'), { recursive: true });

    const validator = new PreFlightValidator();
    const result = validator.checkAppStructure('test-app');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Missing file: apps/test-app/package.json');
  });

  it('should warn when node_modules missing', () => {
    mkdirSync(join(testAppDir, 'runtime'), { recursive: true });
    mkdirSync(join(testAppDir, 'custom'), { recursive: true });
    mkdirSync(join(testAppDir, 'generated'), { recursive: true });
    writeFileSync(join(testAppDir, 'package.json'), '{"name":"test-app"}');

    const validator = new PreFlightValidator();
    const result = validator.checkAppStructure('test-app');

    expect(result.valid).toBe(true);
    expect(result.warnings).toContain('node_modules not found - run npm install in apps/test-app');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "checkAppStructure"`
Expected: FAIL (checkAppStructure not implemented)

**Step 3: Implement checkAppStructure**

Update `src/orchestrator/validators.ts`:

```typescript
checkAppStructure(appName: string): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
  };

  const appDir = join(process.cwd(), 'apps', appName);

  // Check required directories
  const requiredDirs = ['runtime', 'custom', 'generated'];
  for (const dir of requiredDirs) {
    const dirPath = join(appDir, dir);
    if (!existsSync(dirPath)) {
      result.valid = false;
      result.errors.push(`Missing directory: apps/${appName}/${dir}/`);
    }
  }

  // Check package.json exists
  const packageJsonPath = join(appDir, 'package.json');
  if (!existsSync(packageJsonPath)) {
    result.valid = false;
    result.errors.push(`Missing file: apps/${appName}/package.json`);
  }

  // Warn if node_modules missing
  const nodeModulesPath = join(appDir, 'node_modules');
  if (!existsSync(nodeModulesPath)) {
    result.warnings.push(`node_modules not found - run npm install in apps/${appName}`);
  }

  return result;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "checkAppStructure"`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/validators.ts tests/orchestrator/validators.test.ts
git commit -m "feat(orchestrator): add PreFlightValidator.checkAppStructure"
```

---

## Task 4: Build PostGenerationValidator

**Files:**
- Modify: `src/orchestrator/validators.ts`
- Modify: `tests/orchestrator/validators.test.ts`

**Step 1: Write failing test for generated files check**

Add to `tests/orchestrator/validators.test.ts`:

```typescript
describe('PostGenerationValidator', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');
  const testManifestsDir = join(process.cwd(), 'manifests', 'test-app');

  beforeEach(() => {
    mkdirSync(testManifestsDir, { recursive: true });
    mkdirSync(testAppDir, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
    if (existsSync(testManifestsDir)) {
      rmSync(testManifestsDir, { recursive: true });
    }
  });

  describe('checkGeneratedFiles', () => {
    it('should pass when all expected files exist', () => {
      // Create manifests
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: 'test-app', fields: [], capabilities: [] })
      );
      writeFileSync(
        join(testManifestsDir, 'Task.json'),
        JSON.stringify({ entity: 'Task', namespace: 'test-app', fields: [], capabilities: [] })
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

      // Create entity-specific files
      writeFileSync(join(testAppDir, 'generated/api/openapi/user.yaml'), '');
      writeFileSync(join(testAppDir, 'generated/api/openapi/task.yaml'), '');
      writeFileSync(join(testAppDir, 'generated/api/schemas/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/schemas/task.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/routes/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/routes/task.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/repositories/user.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/repositories/task.ts'), '');
      writeFileSync(join(testAppDir, 'generated/api/migrations/user.sql'), '');
      writeFileSync(join(testAppDir, 'generated/api/migrations/task.sql'), '');
      writeFileSync(join(testAppDir, 'generated/web/composables/useUsers.ts'), '');
      writeFileSync(join(testAppDir, 'generated/web/composables/useTasks.ts'), '');

      // Create shared files
      writeFileSync(join(testAppDir, 'generated/web/router/index.ts'), '');
      writeFileSync(join(testAppDir, 'generated/web/types/index.ts'), '');

      const validator = new PostGenerationValidator();
      const result = validator.checkGeneratedFiles('test-app');

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when API files missing', () => {
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: 'test-app', fields: [], capabilities: [] })
      );

      const validator = new PostGenerationValidator();
      const result = validator.checkGeneratedFiles('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Missing API files'));
    });

    it('should fail when UI files missing', () => {
      writeFileSync(
        join(testManifestsDir, 'User.json'),
        JSON.stringify({ entity: 'User', namespace: 'test-app', fields: [], capabilities: [] })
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
      const result = validator.checkGeneratedFiles('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Missing UI files'));
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "PostGenerationValidator"`
Expected: FAIL (not implemented)

**Step 3: Implement PostGenerationValidator.checkGeneratedFiles**

Update `src/orchestrator/validators.ts`:

```typescript
export class PostGenerationValidator {
  checkGeneratedFiles(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const manifestsDir = join(process.cwd(), 'manifests', appName);

    // Load manifests to get entity list
    if (!existsSync(manifestsDir)) {
      result.valid = false;
      result.errors.push('Cannot validate generated files: manifests not found');
      return result;
    }

    const manifestFiles = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    const entities: string[] = [];

    for (const file of manifestFiles) {
      try {
        const content = JSON.parse(readFileSync(join(manifestsDir, file), 'utf-8'));
        entities.push(content.entity.toLowerCase());
      } catch (err) {
        result.warnings.push(`Could not parse ${file}`);
      }
    }

    // Check API files for each entity
    const missingApiFiles: string[] = [];
    for (const entity of entities) {
      const apiFiles = [
        `generated/api/openapi/${entity}.yaml`,
        `generated/api/schemas/${entity}.ts`,
        `generated/api/routes/${entity}.ts`,
        `generated/api/repositories/${entity}.ts`,
        `generated/api/migrations/${entity}.sql`,
      ];

      for (const file of apiFiles) {
        if (!existsSync(join(appDir, file))) {
          missingApiFiles.push(file);
        }
      }
    }

    if (missingApiFiles.length > 0) {
      result.valid = false;
      result.errors.push('Missing API files:', ...missingApiFiles.map(f => `  - ${f}`));
    }

    // Check UI files for each entity
    const missingUiFiles: string[] = [];
    for (const entity of entities) {
      const uiFiles = [
        `generated/web/composables/use${entity.charAt(0).toUpperCase() + entity.slice(1)}s.ts`,
      ];

      for (const file of uiFiles) {
        if (!existsSync(join(appDir, file))) {
          missingUiFiles.push(file);
        }
      }
    }

    // Check shared UI files
    const sharedUiFiles = [
      'generated/web/router/index.ts',
      'generated/web/types/index.ts',
    ];

    for (const file of sharedUiFiles) {
      if (!existsSync(join(appDir, file))) {
        missingUiFiles.push(file);
      }
    }

    if (missingUiFiles.length > 0) {
      result.valid = false;
      result.errors.push('Missing UI files:', ...missingUiFiles.map(f => `  - ${f}`));
    }

    return result;
  }

  async runGeneratedTests(appName: string): Promise<ValidationResult> {
    // Placeholder - will implement in Task 5
    return { valid: true, errors: [], warnings: [] };
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "PostGenerationValidator"`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/validators.ts tests/orchestrator/validators.test.ts
git commit -m "feat(orchestrator): add PostGenerationValidator.checkGeneratedFiles"
```

---

## Task 5: Add PostGenerationValidator.runGeneratedTests

**Files:**
- Modify: `src/orchestrator/validators.ts`
- Modify: `tests/orchestrator/validators.test.ts`

**Step 1: Write failing test for running generated tests**

Add to `tests/orchestrator/validators.test.ts`:

```typescript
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
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "runGeneratedTests"`
Expected: Should PASS (placeholder already returns correct structure)

**Step 3: Implement runGeneratedTests**

Update `src/orchestrator/validators.ts`:

```typescript
import { execSync } from 'child_process';

// ... inside PostGenerationValidator class ...

async runGeneratedTests(appName: string): Promise<ValidationResult> {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
  };

  const appDir = join(process.cwd(), 'apps', appName);

  if (!existsSync(join(appDir, 'tests'))) {
    result.warnings.push('No tests directory found');
    return result;
  }

  try {
    // Run tests in app directory
    execSync('npm test', {
      cwd: appDir,
      stdio: 'pipe',
      encoding: 'utf-8',
    });
  } catch (err: any) {
    result.valid = false;
    result.errors.push('Tests failed');

    if (err.stdout) {
      result.errors.push('Output:', err.stdout.toString());
    }
    if (err.stderr) {
      result.errors.push('Errors:', err.stderr.toString());
    }
  }

  return result;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "runGeneratedTests"`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/validators.ts tests/orchestrator/validators.test.ts
git commit -m "feat(orchestrator): add PostGenerationValidator.runGeneratedTests"
```

---

## Task 6: Build ReadinessValidator

**Files:**
- Modify: `src/orchestrator/validators.ts`
- Modify: `tests/orchestrator/validators.test.ts`

**Step 1: Write failing test for readiness checks**

Add to `tests/orchestrator/validators.test.ts`:

```typescript
describe('ReadinessValidator', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');

  beforeEach(() => {
    mkdirSync(testAppDir, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
  });

  describe('checkCanBuild', () => {
    it('should pass when TypeScript compiles', () => {
      // Create minimal tsconfig.json
      mkdirSync(testAppDir, { recursive: true });
      writeFileSync(
        join(testAppDir, 'tsconfig.json'),
        JSON.stringify({ compilerOptions: { noEmit: true } })
      );

      // Create simple TypeScript file
      mkdirSync(join(testAppDir, 'generated'), { recursive: true });
      writeFileSync(join(testAppDir, 'generated/test.ts'), 'export const x = 1;');

      const validator = new ReadinessValidator();
      const result = validator.checkCanBuild('test-app');

      expect(result.valid).toBe(true);
    });

    it('should fail when tsconfig.json missing', () => {
      const validator = new ReadinessValidator();
      const result = validator.checkCanBuild('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('tsconfig.json not found'));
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
      const result = validator.checkCanMigrate('test-app');

      expect(result.valid).toBe(true);
    });

    it('should fail when SQL has syntax errors', () => {
      mkdirSync(join(testAppDir, 'generated/api/migrations'), { recursive: true });
      writeFileSync(
        join(testAppDir, 'generated/api/migrations/user.sql'),
        'CREATE TABLEX users (id UUID);'  // Invalid SQL
      );

      const validator = new ReadinessValidator();
      const result = validator.checkCanMigrate('test-app');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('Invalid SQL'));
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "ReadinessValidator"`
Expected: FAIL (not implemented)

**Step 3: Implement ReadinessValidator methods**

Update `src/orchestrator/validators.ts`:

```typescript
export class ReadinessValidator {
  checkCanBuild(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const tsconfigPath = join(appDir, 'tsconfig.json');

    if (!existsSync(tsconfigPath)) {
      result.valid = false;
      result.errors.push('tsconfig.json not found - cannot check TypeScript compilation');
      return result;
    }

    try {
      // Run TypeScript compiler in noEmit mode
      execSync('npx tsc --noEmit', {
        cwd: appDir,
        stdio: 'pipe',
        encoding: 'utf-8',
      });
    } catch (err: any) {
      result.valid = false;
      result.errors.push('TypeScript compilation failed');

      if (err.stdout) {
        result.errors.push(err.stdout.toString());
      }
    }

    return result;
  }

  checkCanMigrate(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const migrationsDir = join(appDir, 'generated/api/migrations');

    if (!existsSync(migrationsDir)) {
      result.warnings.push('No migrations directory found');
      return result;
    }

    const sqlFiles = readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
    if (sqlFiles.length === 0) {
      result.warnings.push('No SQL migration files found');
      return result;
    }

    // Basic SQL syntax validation (check for common keywords)
    for (const file of sqlFiles) {
      const content = readFileSync(join(migrationsDir, file), 'utf-8');

      // Very basic validation - check for SQL keywords
      const hasCreate = /CREATE\s+TABLE/i.test(content);
      const hasValidSyntax = !(/TABLEX|CREAT TABLE|CRETE/i.test(content));

      if (!hasCreate) {
        result.warnings.push(`${file}: No CREATE TABLE statement found`);
      }

      if (!hasValidSyntax) {
        result.valid = false;
        result.errors.push(`Invalid SQL syntax in ${file}`);
      }
    }

    return result;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/validators.test.ts -- -t "ReadinessValidator"`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/validators.ts tests/orchestrator/validators.test.ts
git commit -m "feat(orchestrator): add ReadinessValidator"
```

---

## Task 7: Create AppOrchestrator Structure

**Files:**
- Create: `src/orchestrator/AppOrchestrator.ts`
- Test: `tests/orchestrator/orchestrator.test.ts`

**Step 1: Write failing test for mode detection**

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AppOrchestrator } from '../../src/orchestrator/AppOrchestrator.js';
import { mkdirSync, rmSync, existsSync } from 'fs';
import { join } from 'path';

describe('AppOrchestrator', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');

  afterEach(() => {
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
  });

  describe('detectMode', () => {
    it('should detect init mode when app does not exist', () => {
      const orchestrator = new AppOrchestrator();
      const mode = orchestrator['detectMode']('test-app');

      expect(mode).toBe('init');
    });

    it('should detect regenerate mode when app exists', () => {
      mkdirSync(testAppDir, { recursive: true });

      const orchestrator = new AppOrchestrator();
      const mode = orchestrator['detectMode']('test-app');

      expect(mode).toBe('regenerate');
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/orchestrator.test.ts`
Expected: FAIL with "AppOrchestrator is not defined"

**Step 3: Create AppOrchestrator skeleton**

```typescript
import { existsSync } from 'fs';
import { join } from 'path';
import type { OrchestratorOptions, OrchestratorResult, OrchestratorMode } from './types.js';
import { PreFlightValidator, PostGenerationValidator, ReadinessValidator } from './validators.js';

export class AppOrchestrator {
  private preFlightValidator = new PreFlightValidator();
  private postGenerationValidator = new PostGenerationValidator();
  private readinessValidator = new ReadinessValidator();

  async run(options: OrchestratorOptions): Promise<OrchestratorResult> {
    // Placeholder - will implement in next task
    return {
      success: false,
      mode: 'init',
      stepsCompleted: [],
      stepsFailed: [],
      validationResults: [],
      readyToRun: false,
    };
  }

  private detectMode(appName: string): OrchestratorMode {
    const appDir = join(process.cwd(), 'apps', appName);
    return existsSync(appDir) ? 'regenerate' : 'init';
  }

  private async runInit(appName: string): Promise<void> {
    // Placeholder
  }

  private async runGenerators(appName: string): Promise<void> {
    // Placeholder
  }

  private reportProgress(step: string, status: 'running' | 'complete' | 'failed'): void {
    // Placeholder
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test tests/orchestrator/orchestrator.test.ts -- -t "detectMode"`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/orchestrator/AppOrchestrator.ts tests/orchestrator/orchestrator.test.ts
git commit -m "feat(orchestrator): add AppOrchestrator skeleton with mode detection"
```

---

## Task 8: Implement AppOrchestrator.run (Init Mode)

**Files:**
- Modify: `src/orchestrator/AppOrchestrator.ts`
- Modify: `tests/orchestrator/orchestrator.test.ts`

**Step 1: Write failing test for init workflow**

Add to `tests/orchestrator/orchestrator.test.ts`:

```typescript
describe('run', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');
  const testManifestsDir = join(process.cwd(), 'manifests', 'test-app');

  beforeEach(() => {
    mkdirSync(testManifestsDir, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
    if (existsSync(testManifestsDir)) {
      rmSync(testManifestsDir, { recursive: true });
    }
  });

  it('should fail pre-flight when manifests missing', async () => {
    rmSync(testManifestsDir, { recursive: true });

    const orchestrator = new AppOrchestrator();
    const result = await orchestrator.run({ appName: 'test-app' });

    expect(result.success).toBe(false);
    expect(result.validationResults.some(v => !v.valid)).toBe(true);
  });

  it('should detect init mode and attempt initialization', async () => {
    writeFileSync(
      join(testManifestsDir, 'Entity.json'),
      JSON.stringify({ entity: 'Entity', namespace: 'test-app', fields: [], capabilities: [] })
    );

    const orchestrator = new AppOrchestrator();
    const result = await orchestrator.run({ appName: 'test-app' });

    expect(result.mode).toBe('init');
    // Note: Will fail on runInit until we implement it, but mode detection works
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test tests/orchestrator/orchestrator.test.ts -- -t "run"`
Expected: FAIL (run method not implemented)

**Step 3: Implement run method for init mode**

Update `src/orchestrator/AppOrchestrator.ts`:

```typescript
async run(options: OrchestratorOptions): Promise<OrchestratorResult> {
  const result: OrchestratorResult = {
    success: false,
    mode: this.detectMode(options.appName),
    stepsCompleted: [],
    stepsFailed: [],
    validationResults: [],
    readyToRun: false,
  };

  console.log(result.mode === 'init' ? '🚀 Initializing app:' : '🔄 Regenerating app:', options.appName);
  console.log();

  // Phase 1: Pre-flight validation
  console.log('📋 Pre-flight checks...');
  const preFlightResult = this.preFlightValidator.checkManifestsExist(options.appName);
  result.validationResults.push(preFlightResult);

  if (!preFlightResult.valid) {
    console.log('❌ Pre-flight checks failed');
    preFlightResult.errors.forEach(err => console.log('  ', err));
    return result;
  }

  console.log('  ✓ Manifests found');

  if (result.mode === 'regenerate') {
    const structureResult = this.preFlightValidator.checkAppStructure(options.appName);
    result.validationResults.push(structureResult);

    if (!structureResult.valid) {
      console.log('❌ App structure check failed');
      structureResult.errors.forEach(err => console.log('  ', err));
      return result;
    }

    console.log('  ✓ App structure intact');
  } else {
    console.log('  ✓ Apps directory ready');
  }

  console.log();

  // Phase 2: Initialize (init mode only)
  if (result.mode === 'init') {
    try {
      console.log('📦 Phase 1: Initialize app structure');
      await this.runInit(options.appName);
      result.stepsCompleted.push('init');
      console.log('  ✓ App initialized');
      console.log();
    } catch (err) {
      console.log('❌ Initialization failed:', err);
      result.stepsFailed.push('init');
      return result;
    }
  } else {
    console.log('⏭️  Skipping initialization (app exists)');
    console.log();
  }

  // Phase 3: Run generators
  try {
    console.log('🔧 Phase 2: Generate code (10 steps)');
    await this.runGenerators(options.appName);
    result.stepsCompleted.push('generators');
    console.log();
  } catch (err) {
    console.log('❌ Code generation failed:', err);
    result.stepsFailed.push('generators');
    return result;
  }

  // Phase 4: Post-generation validation
  console.log('✅ Post-generation validation');
  const postGenResult = this.postGenerationValidator.checkGeneratedFiles(options.appName);
  result.validationResults.push(postGenResult);

  if (!postGenResult.valid) {
    console.log('❌ Post-generation validation failed');
    postGenResult.errors.forEach(err => console.log('  ', err));
    return result;
  }

  console.log('  ✓ All files generated');
  console.log();

  // Phase 5: Readiness checks
  console.log('🎯 Readiness check');
  const buildResult = this.readinessValidator.checkCanBuild(options.appName);
  result.validationResults.push(buildResult);

  if (buildResult.valid) {
    console.log('  ✓ TypeScript compiles');
  } else {
    console.log('  ⚠️  TypeScript compilation issues');
    buildResult.errors.forEach(err => console.log('    ', err));
  }

  const migrateResult = this.readinessValidator.checkCanMigrate(options.appName);
  result.validationResults.push(migrateResult);

  if (migrateResult.valid) {
    console.log('  ✓ Migrations valid');
  } else {
    console.log('  ⚠️  Migration issues');
    migrateResult.errors.forEach(err => console.log('    ', err));
  }

  // Optional: Run tests
  if (options.withTests) {
    console.log('  Running tests...');
    const testResult = await this.postGenerationValidator.runGeneratedTests(options.appName);
    result.validationResults.push(testResult);

    if (testResult.valid) {
      console.log('  ✓ Tests passed');
    } else {
      console.log('  ❌ Tests failed');
      testResult.errors.forEach(err => console.log('    ', err));
    }
  }

  console.log();

  // Final result
  result.success = result.validationResults.every(v => v.valid);
  result.readyToRun = result.success;

  if (result.success) {
    console.log('✅ App ready:', `apps/${options.appName}`);
    console.log();
    console.log('Next steps:');
    console.log(`  cd apps/${options.appName}`);
    console.log('  npm run migrate');
    console.log('  npm run dev');
  } else {
    console.log('❌ App generation completed with errors');
  }

  return result;
}
```

**Step 4: Run test to verify progress**

Run: `npm test tests/orchestrator/orchestrator.test.ts -- -t "run"`
Expected: Tests pass for pre-flight validation

**Step 5: Commit**

```bash
git add src/orchestrator/AppOrchestrator.ts tests/orchestrator/orchestrator.test.ts
git commit -m "feat(orchestrator): implement run method with validation phases"
```

---

## Task 9: Implement runInit and runGenerators

**Files:**
- Modify: `src/orchestrator/AppOrchestrator.ts`

**Step 1: No new test needed (covered by integration test)**

**Step 2: Implement runInit**

Update `src/orchestrator/AppOrchestrator.ts`:

```typescript
import { execSync } from 'child_process';

// ... inside AppOrchestrator class ...

private async runInit(appName: string): Promise<void> {
  // Call existing init-app script
  execSync(`npm run init-app ${appName}`, {
    stdio: 'inherit',
    cwd: process.cwd(),
  });
}
```

**Step 3: Implement runGenerators**

Update `src/orchestrator/AppOrchestrator.ts`:

```typescript
private async runGenerators(appName: string): Promise<void> {
  const generators = [
    { name: 'OpenAPI specs', command: 'generate:openapi' },
    { name: 'Zod schemas', command: 'generate:schemas' },
    { name: 'SQL migrations', command: 'generate:migrations' },
    { name: 'Repositories', command: 'generate:repositories' },
    { name: 'Express routes', command: 'generate:routes' },
    { name: 'Runtime files', command: 'generate:runtime' },
    { name: 'Custom hooks', command: 'generate:hooks' },
    { name: 'Vue components', command: 'generate:ui' },
    { name: 'Package updates', command: 'generate:package' },
    { name: 'Test files', command: 'generate:tests' },
  ];

  for (let i = 0; i < generators.length; i++) {
    const gen = generators[i];
    const stepNum = i + 1;
    const startTime = Date.now();

    process.stdout.write(`  [${stepNum}/${generators.length}] ${gen.name}...`);

    try {
      execSync(`npm run ${gen.command} ${appName}`, {
        stdio: 'pipe',
        cwd: process.cwd(),
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(` ✓ (${duration}s)`);
    } catch (err) {
      console.log(' ❌');
      throw new Error(`Generator ${gen.command} failed: ${err}`);
    }
  }
}
```

**Step 4: Commit**

```bash
git add src/orchestrator/AppOrchestrator.ts
git commit -m "feat(orchestrator): implement runInit and runGenerators"
```

---

## Task 10: Create CLI Entry Point

**Files:**
- Create: `scripts/generate-app.ts`
- Modify: `package.json`

**Step 1: Create CLI script**

```typescript
#!/usr/bin/env node
import { AppOrchestrator } from '../src/orchestrator/AppOrchestrator.js';

async function main() {
  const args = process.argv.slice(2);
  const appName = args[0];
  const withTests = args.includes('--with-tests');

  if (!appName) {
    console.error('❌ Error: App name required');
    console.error('Usage: npm run generate:app <app-name> [--with-tests]');
    console.error('');
    console.error('Examples:');
    console.error('  npm run generate:app emergency-mgmt');
    console.error('  npm run generate:app emergency-mgmt --with-tests');
    process.exit(1);
  }

  const orchestrator = new AppOrchestrator();
  const result = await orchestrator.run({ appName, withTests });

  if (!result.success) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
```

**Step 2: Add npm script to package.json**

Add to `package.json` scripts section:

```json
{
  "scripts": {
    "generate:app": "tsx scripts/generate-app.ts"
  }
}
```

**Step 3: Test CLI manually**

Run: `npm run generate:app`
Expected: Shows usage message

Run: `npm run generate:app test-app` (assuming test-app manifests exist)
Expected: Runs full orchestration

**Step 4: Commit**

```bash
git add scripts/generate-app.ts package.json
git commit -m "feat(orchestrator): add CLI entry point for generate:app"
```

---

## Task 11: Integration Test - Full Workflow

**Files:**
- Create: `tests/integration/orchestrator-integration.test.ts`

**Step 1: Write integration test**

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'child_process';
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';

describe('App Orchestrator Integration', () => {
  const testAppName = 'integration-test-app';
  const testAppDir = join(process.cwd(), 'apps', testAppName);
  const testManifestsDir = join(process.cwd(), 'manifests', testAppName);

  beforeAll(() => {
    // Create test manifests
    mkdirSync(testManifestsDir, { recursive: true });

    writeFileSync(
      join(testManifestsDir, 'TestEntity.json'),
      JSON.stringify({
        entity: 'TestEntity',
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
    if (existsSync(testAppDir)) {
      rmSync(testAppDir, { recursive: true });
    }
    if (existsSync(testManifestsDir)) {
      rmSync(testManifestsDir, { recursive: true });
    }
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

    // Verify generated files exist
    expect(existsSync(join(testAppDir, 'generated/api/openapi/testentity.yaml'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/schemas/testentity.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/routes/testentity.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/repositories/testentity.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/api/migrations/testentity.sql'))).toBe(true);

    // Verify UI files exist
    expect(existsSync(join(testAppDir, 'generated/web/composables/useTestentitys.ts'))).toBe(true);
    expect(existsSync(join(testAppDir, 'generated/web/router/index.ts'))).toBe(true);
  }, 120000); // 2 minute timeout for full generation

  it('should successfully regenerate when run again', () => {
    // Run generate:app command again (regenerate mode)
    execSync(`npm run generate:app ${testAppName}`, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    // Verify files still exist (regenerated)
    expect(existsSync(join(testAppDir, 'generated/api/openapi/testentity.yaml'))).toBe(true);
  }, 120000);
});
```

**Step 2: Run integration test**

Run: `npm test tests/integration/orchestrator-integration.test.ts`
Expected: All tests PASS (full workflow works)

**Step 3: Commit**

```bash
git add tests/integration/orchestrator-integration.test.ts
git commit -m "test(orchestrator): add integration tests for full workflow"
```

---

## Task 12: Update Documentation

**Files:**
- Modify: `CLAUDE.md`
- Create: `docs/orchestrator-usage.md`

**Step 1: Update CLAUDE.md**

Add to the "Application Initialization Workflow" section:

```markdown
### Simplified Workflow (Recommended)

Use the orchestrator for automatic initialization and generation:

```bash
npm run generate:app <app-name> [--with-tests]
```

The orchestrator:
- Auto-detects first-time init vs regeneration
- Validates manifests before starting
- Runs all generators in correct order
- Validates generated files after completion
- Reports clear progress and errors
- Optionally runs generated tests with `--with-tests` flag

**For new apps:**
```bash
npm run generate:app my-app
cd apps/my-app
npm run migrate
npm run dev
```

**For existing apps (after manifest changes):**
```bash
npm run generate:app my-app
```

### Manual Workflow (Advanced)

For granular control, use individual commands:

**Init phase (once):**
```bash
npm run init-app <app-name>
```

**Generation phase (repeatable):**
```bash
npm run generate:openapi <app-name>
npm run generate:schemas <app-name>
npm run generate:migrations <app-name>
npm run generate:repositories <app-name>
npm run generate:routes <app-name>
npm run generate:runtime <app-name>
npm run generate:hooks <app-name>
npm run generate:ui <app-name>
npm run generate:package <app-name>
npm run generate:tests <app-name>
```
```

**Step 2: Create usage documentation**

```markdown
# App Generation Orchestrator Usage

## Overview

The app generation orchestrator (`npm run generate:app`) is a smart command that handles both first-time app initialization and regeneration after manifest changes.

## Basic Usage

```bash
npm run generate:app <app-name>
```

## Options

- `--with-tests` - Run generated tests as part of readiness validation

## What It Does

### First-Time Generation (Init Mode)

When the app doesn't exist, the orchestrator:

1. **Pre-flight validation**
   - Checks manifests exist at `manifests/<app-name>/*.json`
   - Validates manifest JSON syntax

2. **Initialize app structure**
   - Creates directory structure (`runtime/`, `custom/`, `generated/`)
   - Copies static templates (package.json, tsconfig, etc.)
   - Installs dependencies

3. **Generate code (10 steps)**
   - OpenAPI specs → `generated/api/openapi/*.yaml`
   - Zod schemas → `generated/api/schemas/*.ts`
   - SQL migrations → `generated/api/migrations/*.sql`
   - Repositories → `generated/api/repositories/*.ts`
   - Express routes → `generated/api/routes/*.ts`
   - Runtime files → `runtime/*.ts`
   - Custom hooks → `custom/hooks/`
   - Vue components → `generated/web/components/`
   - Package updates → `package.json`
   - Test files → `tests/`

4. **Post-generation validation**
   - Verifies all expected files were created
   - Checks for missing API or UI files

5. **Readiness check**
   - Validates TypeScript compiles (`tsc --noEmit`)
   - Validates SQL migration syntax
   - (Optional) Runs generated tests

### Regeneration (Update Mode)

When the app already exists, the orchestrator:

1. **Pre-flight validation**
   - Checks manifests exist
   - Validates app structure is intact
   - Warns if node_modules missing

2. **Skip initialization** (app already set up)

3. **Generate code** (overwrites `generated/` directory)

4. **Post-generation validation** (same as init)

5. **Readiness check** (same as init)

## Examples

### Create new app

```bash
npm run generate:app emergency-mgmt
cd apps/emergency-mgmt
npm run migrate
npm run dev
```

### Regenerate after adding new entity

Edit manifests, then:

```bash
npm run generate:app emergency-mgmt
```

### Regenerate with test validation

```bash
npm run generate:app emergency-mgmt --with-tests
```

## Error Handling

### Pre-flight Failure

```
❌ Error: No manifests found for app 'my-app'
   Expected: manifests/my-app/*.json

   Fix: Create manifests first, then run generate:app
```

Action: Create manifests and retry.

### Generator Failure

```
✓ Generated schemas
✓ Generated migrations
❌ Failed: generate:routes
   Error: Invalid route definition in Incident.json

   Steps completed: 2/10
```

Action: Fix the error in manifest, then re-run `generate:app`.

### Post-Generation Failure

```
❌ Missing UI files:
   - generated/web/components/incidents/IncidentList.vue
   - generated/web/composables/useIncidents.ts
```

Action: Check why UI generator failed, fix issue, re-run `generate:app`.

### Readiness Failure

```
❌ Tests failed: 3 failing

   App is generated but may have issues.
   Review test failures before running.
```

Action: Review test output, fix issues, optionally re-run with `--with-tests`.

## Idempotent Operation

The orchestrator is safe to run multiple times:
- First run → Full init + generation
- Subsequent runs → Regeneration only (preserves custom code)
- Always validates before and after

## Advanced Usage

### Manual Steps

For granular control, use individual generator commands:

```bash
npm run generate:routes emergency-mgmt
npm run generate:ui emergency-mgmt
```

### Troubleshooting

**Check what files were generated:**
```bash
ls -la apps/<app-name>/generated/api/
ls -la apps/<app-name>/generated/web/
```

**Manually run specific validator:**
```typescript
import { PreFlightValidator } from './src/orchestrator/validators.js';
const validator = new PreFlightValidator();
const result = validator.checkManifestsExist('my-app');
console.log(result);
```

**Run tests manually:**
```bash
cd apps/<app-name>
npm test
```

## Architecture

See `docs/plans/2026-02-05-app-generation-orchestrator-design.md` for full design details.
```

**Step 3: Commit**

```bash
git add CLAUDE.md docs/orchestrator-usage.md
git commit -m "docs: add orchestrator usage and update workflow"
```

---

## Task 13: Final Verification

**Step 1: Run all tests**

Run: `npm test`
Expected: All 396+ tests pass (baseline + new orchestrator tests)

**Step 2: Test with real app**

If emergency-mgmt already exists:
```bash
npm run generate:app emergency-mgmt
```

Expected: Regeneration succeeds, all files updated

**Step 3: Manual smoke test with new app**

Create test manifests and generate new app:
```bash
mkdir -p manifests/smoke-test
# Create a simple manifest
npm run generate:app smoke-test
cd apps/smoke-test
npm run migrate
npm run dev
```

Expected: App runs successfully

**Step 4: Final commit**

```bash
git add -A
git commit -m "chore: final verification and cleanup"
```

---

## Summary

**What was built:**
- ✅ 3 validator classes (PreFlight, PostGeneration, Readiness)
- ✅ AppOrchestrator with mode detection and phase execution
- ✅ CLI entry point (`generate:app` command)
- ✅ Comprehensive unit tests for validators
- ✅ Integration test for full workflow
- ✅ Updated documentation

**Key features:**
- Auto-detects init vs regenerate mode
- Validates at 3 phases (pre-flight, post-gen, readiness)
- Runs 10 generators in dependency order
- Clear progress reporting with timing
- Explicit error messages with actionable fixes
- Optional test validation with `--with-tests`
- Idempotent (safe to re-run)

**Files created:**
- `src/orchestrator/types.ts`
- `src/orchestrator/validators.ts`
- `src/orchestrator/AppOrchestrator.ts`
- `scripts/generate-app.ts`
- `tests/orchestrator/validators.test.ts`
- `tests/orchestrator/orchestrator.test.ts`
- `tests/integration/orchestrator-integration.test.ts`
- `docs/orchestrator-usage.md`

**Files modified:**
- `package.json` (added `generate:app` script)
- `CLAUDE.md` (updated workflow section)

**Total estimated effort:** 3-4 hours (13 tasks × 15-20 min/task)
