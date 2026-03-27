# Co-Located Test Architecture Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move generated tests from `apps/{app}/tests/` to co-located structure within `apps/{app}/generated/` for architectural consistency and custom test separation.

**Architecture:** Update TestGenerator to output to new paths (`api/tests/`, `web/tests/`, `tests-shared/`), update BootstrapGenerator templates for vitest.config and package.json, regenerate emergency-mgmt app, verify tests pass.

**Tech Stack:** TypeScript, Vitest, Node.js

---

## Task 1: Update TestGenerator - Unit API Tests Path

**Files:**
- Modify: `src/generators/test-generator.ts:37`

**Step 1: Write test for new unit API test path**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate unit API tests in api/tests/unit/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const unitTest = files.find(f => f.filename.includes('incidents') && f.filename.includes('unit'));
  
  expect(unitTest?.filename).toBe('api/tests/unit/incidents.test.ts');
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL with path mismatch

**Step 3: Update TestGenerator unit API test path**

```typescript
// src/generators/test-generator.ts:37
filename: `api/tests/unit/${entityName}.test.ts`,  // Was: unit/api/${entityName}.test.ts
```

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move unit API tests to api/tests/unit/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Update TestGenerator - Integration API Tests Path

**Files:**
- Modify: `src/generators/test-generator.ts:49`

**Step 1: Write test for new integration API test path**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate integration API tests in api/tests/integration/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const integrationTest = files.find(f => f.filename.includes('incidents') && f.filename.includes('integration') && !f.filename.includes('Repository'));
  
  expect(integrationTest?.filename).toBe('api/tests/integration/incidents.integration.test.ts');
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update TestGenerator integration API test path**

```typescript
// src/generators/test-generator.ts:49
filename: `api/tests/integration/${entityName}.integration.test.ts`,  // Was: integration/api/${entityName}.test.ts
```

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move integration API tests to api/tests/integration/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Update TestGenerator - Repository Tests Path

**Files:**
- Modify: `src/generators/test-generator.ts:~503`

**Step 1: Write test for new repository test path**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate repository tests in api/tests/integration/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const repoTest = files.find(f => f.filename.includes('IncidentRepository') && f.filename.includes('integration'));
  
  expect(repoTest?.filename).toBe('api/tests/integration/IncidentRepository.integration.test.ts');
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update TestGenerator repository test path**

```typescript
// src/generators/test-generator.ts:~503
filename: `api/tests/integration/${manifest.entity}Repository.integration.test.ts`,  // Was: integration/repositories/...
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move repository tests to api/tests/integration/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Update TestGenerator - UI Tests Paths

**Files:**
- Modify: `src/generators/test-generator.ts:~683` (and surrounding UI test generation)

**Step 1: Write test for new UI test paths**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate UI tests in web/tests/unit/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  
  const listTest = files.find(f => f.filename.includes('IncidentList') && f.filename.includes('test.ts'));
  const formTest = files.find(f => f.filename.includes('IncidentForm') && f.filename.includes('test.ts'));
  const detailTest = files.find(f => f.filename.includes('IncidentDetail') && f.filename.includes('test.ts'));
  
  expect(listTest?.filename).toBe('web/tests/unit/incidentList.test.ts');
  expect(formTest?.filename).toBe('web/tests/unit/incidentForm.test.ts');
  expect(detailTest?.filename).toBe('web/tests/unit/incidentDetail.test.ts');
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update TestGenerator UI test paths**

```typescript
// src/generators/test-generator.ts:~683 (List test)
filename: `web/tests/unit/${entityName.toLowerCase()}List.test.ts`,  // Was: unit/ui/${entityName}List.test.ts

// Form test
filename: `web/tests/unit/${entityName.toLowerCase()}Form.test.ts`,

// Detail test
filename: `web/tests/unit/${entityName.toLowerCase()}Detail.test.ts`,
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move UI tests to web/tests/unit/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Update TestGenerator - Factory Files Path

**Files:**
- Modify: `src/generators/test-generator.ts:~980`

**Step 1: Write test for new factory path**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate factories in tests-shared/factories/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const factory = files.find(f => f.filename.includes('incidentFactory'));
  
  expect(factory?.filename).toBe('tests-shared/factories/incidentFactory.ts');
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update TestGenerator factory path**

```typescript
// src/generators/test-generator.ts:~980
filename: `tests-shared/factories/${entityName.toLowerCase()}Factory.ts`,  // Was: factories/${entityName}Factory.ts
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move factories to tests-shared/factories/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Update TestGenerator - Helper Files Paths

**Files:**
- Modify: `src/generators/test-generator.ts:~1045,~1049`

**Step 1: Write test for new helper paths**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should generate test helpers in tests-shared/ directory', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  
  const dbHelper = files.find(f => f.filename.includes('database') && f.filename.includes('helpers'));
  const globalSetup = files.find(f => f.filename.includes('global-setup'));
  
  expect(dbHelper?.filename).toBe('tests-shared/helpers/database.ts');
  expect(globalSetup?.filename).toBe('tests-shared/global-setup.ts');
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update TestGenerator helper paths**

```typescript
// src/generators/test-generator.ts:~1045
filename: 'tests-shared/helpers/database.ts',  // Was: helpers/database.ts

// src/generators/test-generator.ts:~1049
filename: 'tests-shared/global-setup.ts',  // Was: global-setup.ts
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): move test helpers to tests-shared/

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Update Test Import Paths - API Unit Tests

**Files:**
- Modify: `src/generators/test-generator.ts` (unit API test template import paths)

**Step 1: Write test for co-located imports**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should use co-located import paths in unit API tests', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const unitTest = files.find(f => f.filename === 'api/tests/unit/incidents.test.ts');
  
  expect(unitTest?.content).toContain("from '../../routes/incidents'");
  expect(unitTest?.content).toContain("from '../../schemas/Incident'");
  expect(unitTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory'");
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update import paths in unit API test template**

```typescript
// src/generators/test-generator.ts (unit API test template)
import { ${routerName} } from '../../routes/${entityName.toLowerCase()}';
import { ${schemaName} } from '../../schemas/${manifest.entity}';
import { ${factoryName} } from '../../../tests-shared/factories/${entityName.toLowerCase()}Factory';
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): use co-located imports in unit API tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Update Test Import Paths - API Integration Tests

**Files:**
- Modify: `src/generators/test-generator.ts` (integration API test template import paths)

**Step 1: Write test for co-located imports in integration tests**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should use co-located import paths in integration API tests', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const integrationTest = files.find(f => f.filename === 'api/tests/integration/incidents.integration.test.ts');
  
  expect(integrationTest?.content).toContain("from '../../routes/incidents'");
  expect(integrationTest?.content).toContain("from '../../../tests-shared/helpers/database'");
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update import paths in integration API test template**

```typescript
// src/generators/test-generator.ts (integration API test template)
import { ${routerName} } from '../../routes/${entityName.toLowerCase()}';
import { dbHelper } from '../../../tests-shared/helpers/database';
import { ${factoryName} } from '../../../tests-shared/factories/${entityName.toLowerCase()}Factory';
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): use co-located imports in integration API tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Update Test Import Paths - Repository Tests

**Files:**
- Modify: `src/generators/test-generator.ts` (repository test template import paths)

**Step 1: Write test for co-located imports in repository tests**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should use co-located import paths in repository tests', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const repoTest = files.find(f => f.filename === 'api/tests/integration/IncidentRepository.integration.test.ts');
  
  expect(repoTest?.content).toContain("from '../../repositories/IncidentRepository'");
  expect(repoTest?.content).toContain("from '../../../tests-shared/helpers/database'");
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update import paths in repository test template**

```typescript
// src/generators/test-generator.ts (repository test template)
import { ${repositoryName} } from '../../repositories/${manifest.entity}Repository';
import { dbHelper } from '../../../tests-shared/helpers/database';
import { ${factoryName} } from '../../../tests-shared/factories/${entityName.toLowerCase()}Factory';
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): use co-located imports in repository tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Update Test Import Paths - UI Tests

**Files:**
- Modify: `src/generators/test-generator.ts` (UI test template import paths)

**Step 1: Write test for co-located imports in UI tests**

```typescript
// Add to tests/generators/test-generator.test.ts
it('should use co-located import paths in UI tests', () => {
  const generator = new TestGenerator(manifests);
  const files = generator.generateFiles();
  const listTest = files.find(f => f.filename === 'web/tests/unit/incidentList.test.ts');
  
  expect(listTest?.content).toContain("from '../../components/incidents/IncidentList.vue'");
  expect(listTest?.content).toContain("from '../../composables/useIncidents'");
  expect(listTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory'");
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: FAIL

**Step 3: Update import paths in UI test templates**

```typescript
// src/generators/test-generator.ts (UI test templates)
import IncidentList from '../../components/incidents/IncidentList.vue';
import { useIncidents } from '../../composables/useIncidents';
import { incidentFactory } from '../../../tests-shared/factories/incidentFactory';
```

**Step 4: Run test**

Run: `npm test -- tests/generators/test-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/test-generator.test.ts src/generators/test-generator.ts
git commit -m "feat(test-generator): use co-located imports in UI tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Update BootstrapGenerator - Vitest Config Template

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts` (vitest.config template)

**Step 1: Write test for new vitest config template**

```typescript
// Add to tests/generators/bootstrap-generator.test.ts
it('should generate vitest config with co-located test paths', () => {
  const generator = new BootstrapGenerator('test-app', manifests);
  const files = generator.generateFiles();
  const vitestConfig = files.find(f => f.filename === 'vitest.config.ts');
  
  expect(vitestConfig?.content).toContain("config({ path: './generated/tests-shared/.env' })");
  expect(vitestConfig?.content).toContain("globalSetup: './generated/tests-shared/global-setup.ts'");
  expect(vitestConfig?.content).toContain("'generated/api/tests/**/*.test.ts'");
  expect(vitestConfig?.content).toContain("'generated/web/tests/**/*.test.ts'");
  expect(vitestConfig?.content).toContain("'custom/tests/**/*.test.ts'");
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: FAIL

**Step 3: Update BootstrapGenerator vitest config template**

```typescript
// src/generators/bootstrap/BootstrapGenerator.ts
private generateVitestConfig(): string {
  return `import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import vue from '@vitejs/plugin-vue';

config({ path: './generated/tests-shared/.env' });

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'happy-dom',
    globalSetup: './generated/tests-shared/global-setup.ts',

    include: [
      'generated/api/tests/**/*.test.ts',
      'generated/web/tests/**/*.test.ts',
      'custom/tests/**/*.test.ts'
    ],

    exclude: [
      'node_modules/**',
      'dist/**',
      '**/*.integration.test.ts'
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'generated/api/**/*.ts',
        'generated/web/**/*.ts',
        'custom/**/*.ts'
      ],
      exclude: [
        '**/*.test.ts',
        '**/*.integration.test.ts',
        'generated/tests-shared/**',
        'generated/api/migrations/**'
      ]
    },

    pool: 'forks',
    isolate: false,
    maxForks: 1,
    minForks: 1
  }
});`;
}
```

**Step 4: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/bootstrap-generator.test.ts src/generators/bootstrap/BootstrapGenerator.ts
git commit -m "feat(bootstrap): update vitest config for co-located tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Update BootstrapGenerator - Package.json Test Scripts

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts` (package.json template)

**Step 1: Write test for new package.json test scripts**

```typescript
// Add to tests/generators/bootstrap-generator.test.ts
it('should generate package.json with domain-specific test scripts', () => {
  const generator = new BootstrapGenerator('test-app', manifests);
  const files = generator.generateFiles();
  const packageJson = files.find(f => f.filename === 'package.json');
  
  const pkg = JSON.parse(packageJson!.content);
  expect(pkg.scripts['test']).toBe('vitest');
  expect(pkg.scripts['test:unit']).toBe('vitest run');
  expect(pkg.scripts['test:integration']).toBe("vitest run --include '**/*.integration.test.ts'");
  expect(pkg.scripts['test:api']).toBe('vitest run generated/api/tests');
  expect(pkg.scripts['test:ui']).toBe('vitest run generated/web/tests');
  expect(pkg.scripts['test:custom']).toBe('vitest run custom/tests');
  expect(pkg.scripts['test:coverage']).toBe('vitest run --coverage');
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: FAIL

**Step 3: Update BootstrapGenerator package.json test scripts**

```typescript
// src/generators/bootstrap/BootstrapGenerator.ts
private generatePackageJson(): string {
  return JSON.stringify({
    // ... existing fields ...
    scripts: {
      "build": "tsc",
      "start": "node dist/runtime/start.js",
      "dev": "tsx watch runtime/start.ts",
      "migrate": "tsx runtime/migrate.ts",
      "test": "vitest",
      "test:unit": "vitest run",
      "test:integration": "vitest run --include '**/*.integration.test.ts'",
      "test:api": "vitest run generated/api/tests",
      "test:ui": "vitest run generated/web/tests",
      "test:custom": "vitest run custom/tests",
      "test:coverage": "vitest run --coverage"
    },
    // ... existing fields ...
  }, null, 2);
}
```

**Step 4: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/bootstrap-generator.test.ts src/generators/bootstrap/BootstrapGenerator.ts
git commit -m "feat(bootstrap): add domain-specific test scripts to package.json

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Remove Old Test Directory Creation from Bootstrap

**Files:**
- Modify: `src/generators/bootstrap/BootstrapGenerator.ts`

**Step 1: Write test to verify old test directory is not created**

```typescript
// Add to tests/generators/bootstrap-generator.test.ts
it('should not create old tests/ directory structure', () => {
  const generator = new BootstrapGenerator('test-app', manifests);
  const files = generator.generateFiles();
  
  const oldTestDirs = files.filter(f => 
    f.filename.startsWith('tests/unit/') || 
    f.filename.startsWith('tests/integration/') ||
    f.filename.startsWith('tests/factories/') ||
    f.filename.startsWith('tests/helpers/')
  );
  
  expect(oldTestDirs).toHaveLength(0);
});
```

**Step 2: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: PASS (or FAIL if old logic still exists)

**Step 3: Remove old test directory creation logic**

```typescript
// src/generators/bootstrap/BootstrapGenerator.ts
// Remove any logic that creates tests/ directory structure
// (This may already be removed if only TestGenerator creates test files)
```

**Step 4: Run test**

Run: `npm test -- tests/generators/bootstrap-generator.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/generators/bootstrap-generator.test.ts src/generators/bootstrap/BootstrapGenerator.ts
git commit -m "refactor(bootstrap): remove old test directory creation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 14: Regenerate Emergency-Mgmt App with New Structure

**Files:**
- Delete: `apps/emergency-mgmt/tests/` (entire directory)
- Generate: New test structure in `apps/emergency-mgmt/generated/`

**Step 1: Delete old test directory**

```bash
rm -rf apps/emergency-mgmt/tests/
```

**Step 2: Regenerate tests with new structure**

Run: `npm run generate:tests emergency-mgmt`
Expected: Files created in `generated/api/tests/`, `generated/web/tests/`, `generated/tests-shared/`

**Step 3: Verify new structure exists**

```bash
ls -la apps/emergency-mgmt/generated/api/tests/
ls -la apps/emergency-mgmt/generated/web/tests/
ls -la apps/emergency-mgmt/generated/tests-shared/
```

Expected: Test files present in new locations

**Step 4: Commit**

```bash
git add apps/emergency-mgmt/
git commit -m "refactor(emergency-mgmt): regenerate tests in co-located structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 15: Update Emergency-Mgmt Vitest Config

**Files:**
- Modify: `apps/emergency-mgmt/vitest.config.ts`

**Step 1: Update vitest.config.ts with new paths**

```typescript
// apps/emergency-mgmt/vitest.config.ts
import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import vue from '@vitejs/plugin-vue';

config({ path: './generated/tests-shared/.env' });

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'happy-dom',
    globalSetup: './generated/tests-shared/global-setup.ts',

    include: [
      'generated/api/tests/**/*.test.ts',
      'generated/web/tests/**/*.test.ts',
      'custom/tests/**/*.test.ts'
    ],

    exclude: [
      'node_modules/**',
      'dist/**',
      '**/*.integration.test.ts'
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'generated/api/**/*.ts',
        'generated/web/**/*.ts',
        'custom/**/*.ts'
      ],
      exclude: [
        '**/*.test.ts',
        '**/*.integration.test.ts',
        'generated/tests-shared/**',
        'generated/api/migrations/**'
      ]
    },

    pool: 'forks',
    isolate: false,
    maxForks: 1,
    minForks: 1
  }
});
```

**Step 2: Commit**

```bash
git add apps/emergency-mgmt/vitest.config.ts
git commit -m "refactor(emergency-mgmt): update vitest config for co-located tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 16: Update Emergency-Mgmt Package.json Test Scripts

**Files:**
- Modify: `apps/emergency-mgmt/package.json`

**Step 1: Update test scripts**

```json
{
  "scripts": {
    "test": "vitest",
    "test:unit": "vitest run",
    "test:integration": "vitest run --include '**/*.integration.test.ts'",
    "test:api": "vitest run generated/api/tests",
    "test:ui": "vitest run generated/web/tests",
    "test:custom": "vitest run custom/tests",
    "test:coverage": "vitest run --coverage"
  }
}
```

**Step 2: Commit**

```bash
git add apps/emergency-mgmt/package.json
git commit -m "refactor(emergency-mgmt): add domain-specific test scripts

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 17: Run Emergency-Mgmt Unit Tests

**Files:**
- No file changes

**Step 1: Run unit tests**

Run: `cd apps/emergency-mgmt && npm run test:unit`
Expected: All tests pass

**Step 2: Verify API tests run**

Run: `cd apps/emergency-mgmt && npm run test:api`
Expected: API tests pass

**Step 3: Verify UI tests run**

Run: `cd apps/emergency-mgmt && npm run test:ui`
Expected: UI tests pass

**Step 4: Run integration tests**

Run: `cd apps/emergency-mgmt && npm run test:integration`
Expected: Integration tests pass

**Step 5: No commit (verification only)**

---

## Task 18: Update Platform Test References

**Files:**
- Check: `tests/` directory for any references to old test paths

**Step 1: Search for old test path references**

Run: `grep -r "tests/unit/api" tests/`
Expected: Find any platform tests that reference old structure

**Step 2: Update platform tests if needed**

Update any test files that reference old test structure paths.

**Step 3: Run platform tests**

Run: `npm test`
Expected: All platform tests pass

**Step 4: Commit if changes made**

```bash
git add tests/
git commit -m "test(platform): update test references for co-located structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 19: Update CLAUDE.md Documentation

**Files:**
- Modify: `CLAUDE.md`

**Step 1: Update test architecture documentation**

Add section documenting co-located test structure:

```markdown
### Generated Test Structure (Co-Located)

Tests are generated in a co-located structure within `apps/{app}/generated/`:

**API Tests:**
- `generated/api/tests/unit/` - Unit tests for routes and schemas
- `generated/api/tests/integration/` - Integration tests for routes and repositories

**UI Tests:**
- `generated/web/tests/unit/` - Unit tests for Vue components and composables

**Shared Test Infrastructure:**
- `generated/tests-shared/factories/` - Test data factories
- `generated/tests-shared/helpers/` - Test utilities (database, mocks)
- `generated/tests-shared/global-setup.ts` - Vitest global setup

**Custom Tests:**
- `custom/tests/unit/` - Human-written unit tests
- `custom/tests/integration/` - Human-written integration tests

**Test Commands:**
- `npm test` - Run unit tests only
- `npm run test:unit` - Run unit tests explicitly
- `npm run test:integration` - Run integration tests
- `npm run test:api` - Run API tests only
- `npm run test:ui` - Run UI tests only
- `npm run test:custom` - Run custom tests only
- `npm run test:coverage` - Run tests with coverage report
```

**Step 2: Commit documentation**

```bash
git add CLAUDE.md
git commit -m "docs: document co-located test architecture

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 20: Final Verification - Run Full Test Suite

**Files:**
- No file changes

**Step 1: Run all platform tests**

Run: `npm test`
Expected: All tests pass (29 generator tests + 367 platform tests = 396 total)

**Step 2: Run emergency-mgmt tests**

Run: `cd apps/emergency-mgmt && npm test`
Expected: All tests pass

**Step 3: Verify no old test directory exists**

Run: `ls apps/emergency-mgmt/tests/ 2>&1`
Expected: "No such file or directory"

**Step 4: Verify new structure exists**

Run: `ls -R apps/emergency-mgmt/generated/api/tests/`
Run: `ls -R apps/emergency-mgmt/generated/web/tests/`
Run: `ls -R apps/emergency-mgmt/generated/tests-shared/`
Expected: Test files present

**Step 5: No commit (verification only)**

---

## Success Criteria

✅ All TestGenerator output paths updated to co-located structure
✅ All test import paths use co-located relative imports
✅ BootstrapGenerator templates updated for vitest.config and package.json
✅ Emergency-mgmt app regenerated with new test structure
✅ Old `tests/` directory removed
✅ All unit tests pass (`npm test`)
✅ All integration tests pass (`npm run test:integration`)
✅ Domain-specific test commands work (`test:api`, `test:ui`, `test:custom`)
✅ Platform tests still pass (396 total)
✅ Documentation updated in CLAUDE.md

