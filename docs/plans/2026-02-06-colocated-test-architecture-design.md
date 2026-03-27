# Co-Located Test Architecture Design

**Date:** 2026-02-06
**Status:** Approved
**Phase:** Prototype

## Overview

Move generated tests from `apps/{app}/tests/` to co-located structure within `apps/{app}/generated/` to achieve architectural consistency, regeneration safety, and enable custom test extensions.

## Motivation

**Current State:**
- Generated tests live in `apps/{app}/tests/`
- Inconsistent with "generated code in `generated/`" principle
- No clear separation between generated and custom tests
- Risk of custom tests being overwritten on regeneration

**Goals:**
1. **Consistency** - All generated code in `generated/` folder
2. **Regeneration safety** - Crystal clear what gets overwritten
3. **Custom test separation** - Enable `custom/tests/` for human-written tests
4. **Domain co-location** - Tests live near code they test

## Architecture

### Directory Structure

```
apps/{app}/
  generated/
    api/
      routes/
        incidents.ts
        locations.ts
      schemas/
        Incident.ts
        Location.ts
      repositories/
        IncidentRepository.ts
        LocationRepository.ts
      migrations/
        001_incidents.sql
        002_locations.sql
      tests/                          # NEW: All API tests co-located
        unit/
          incidents.test.ts           # Tests routes/incidents.ts
          locations.test.ts
          IncidentSchema.test.ts      # Tests schemas/Incident.ts
        integration/
          incidents.integration.test.ts
          IncidentRepository.integration.test.ts

    web/
      components/
        incidents/
          IncidentList.vue
          IncidentForm.vue
          IncidentDetail.vue
        locations/
      composables/
        useIncidents.ts
        useLocations.ts
      tests/                          # NEW: All UI tests co-located
        unit/
          IncidentList.test.ts        # Tests components/incidents/IncidentList.vue
          IncidentForm.test.ts
          IncidentDetail.test.ts
          useIncidents.test.ts        # Tests composables/useIncidents.ts
        integration/
          incidents-e2e.test.ts

    tests-shared/                     # NEW: Shared test infrastructure
      factories/
        IncidentFactory.ts
        LocationFactory.ts
      helpers/
        database.ts
        mockVue.ts
      global-setup.ts
      .env

  custom/
    tests/                            # NEW: Custom/human-written tests
      unit/
        api/
          incidents-business-rules.test.ts
        ui/
          incident-workflow.test.ts
      integration/
        api/
          incident-assignment-flow.integration.test.ts
        e2e/
          complete-incident-lifecycle.test.ts
      fixtures/
        test-scenarios.json
      helpers/
        custom-assertions.ts
```

### Key Decisions

1. **Domain Separation**: API tests in `api/tests/`, UI tests in `web/tests/`
2. **Shared Infrastructure**: Factories and helpers in `tests-shared/` (not domain-specific)
3. **Test Naming**:
   - `*.test.ts` for unit tests
   - `*.integration.test.ts` for integration tests
4. **Import Paths**: Tests import from `../routes/incidents` (relative, co-located)
5. **No Backwards Compatibility**: Clean break, prototype phase allows this

## Implementation Details

### Vitest Configuration

**Updated `vitest.config.ts`:**
```typescript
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

    // Include patterns for co-located tests
    include: [
      'generated/api/tests/**/*.test.ts',
      'generated/web/tests/**/*.test.ts',
      'custom/tests/**/*.test.ts'
    ],

    // Exclude integration tests from default run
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

**Updated `package.json` scripts:**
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

### Test Generator Changes

**Updated Output Paths:**
```typescript
export class TestGenerator {
  generateFiles(): GeneratedFile[] {
    return [
      // API unit tests → generated/api/tests/unit/
      ...this.generateUnitAPITests(),

      // API integration tests → generated/api/tests/integration/
      ...this.generateAPIIntegrationTests(),

      // Repository integration tests → generated/api/tests/integration/
      ...this.generateRepositoryTests(),

      // UI unit tests → generated/web/tests/unit/
      ...this.generateUITests(),

      // Shared infrastructure → generated/tests-shared/
      ...this.generateFactories(),
      this.generateDatabaseHelper(),
      this.generateGlobalSetup(),
    ];
  }

  private generateUnitAPITests(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `api/tests/unit/${manifest.entity}.test.ts`,
      content: this.generateAPITestContent(manifest)
    }));
  }

  private generateAPIIntegrationTests(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `api/tests/integration/${manifest.entity}.integration.test.ts`,
      content: this.generateIntegrationTestContent(manifest)
    }));
  }

  private generateUITests(): GeneratedFile[] {
    return this.manifests.flatMap(manifest => [
      {
        filename: `web/tests/unit/${manifest.entity}List.test.ts`,
        content: this.generateListTestContent(manifest)
      },
      {
        filename: `web/tests/unit/${manifest.entity}Form.test.ts`,
        content: this.generateFormTestContent(manifest)
      },
      {
        filename: `web/tests/unit/${manifest.entity}Detail.test.ts`,
        content: this.generateDetailTestContent(manifest)
      }
    ]);
  }

  private generateFactories(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `tests-shared/factories/${manifest.entity}Factory.ts`,
      content: this.generateFactoryContent(manifest)
    }));
  }

  private generateDatabaseHelper(): GeneratedFile {
    return {
      filename: 'tests-shared/helpers/database.ts',
      content: this.generateDatabaseHelperContent()
    };
  }

  private generateGlobalSetup(): GeneratedFile {
    return {
      filename: 'tests-shared/global-setup.ts',
      content: this.generateGlobalSetupContent()
    };
  }
}
```

**Import Path Benefits:**
```typescript
// API test imports (shorter due to co-location)
import { incidentsRouter } from '../routes/incidents';  // Was: ../../generated/api/routes/incidents
import { IncidentSchema } from '../schemas/Incident';   // Was: ../../generated/api/schemas/Incident
import { IncidentFactory } from '../../tests-shared/factories/IncidentFactory';

// UI test imports
import IncidentList from '../components/incidents/IncidentList.vue';
import { useIncidents } from '../composables/useIncidents';
import { IncidentFactory } from '../../tests-shared/factories/IncidentFactory';
```

### Custom Test Support

**Purpose:**
- Test custom business logic in `custom/hooks/`
- Test custom UI components in `custom/web/components/`
- E2E tests spanning multiple entities
- Tests that should never be overwritten

**Example Custom Test:**
```typescript
// custom/tests/unit/api/incidents-business-rules.test.ts
import { describe, it, expect } from 'vitest';
import { incidentsRouter } from '../../../generated/api/routes/incidents';
import { IncidentFactory } from '../../../generated/tests-shared/factories/IncidentFactory';
import { validateIncidentEscalation } from '../../hooks/incidents';

describe('Incident Business Rules (Custom)', () => {
  it('should escalate critical incidents after 30 minutes', async () => {
    const incident = IncidentFactory.build({ severity: 'critical' });

    const shouldEscalate = validateIncidentEscalation(incident, 35);
    expect(shouldEscalate).toBe(true);
  });
});
```

**Guidelines:**
- ✅ **DO**: Test custom hooks, business logic, external integrations
- ✅ **DO**: Test custom UI components
- ✅ **DO**: E2E tests spanning multiple entities
- ❌ **DON'T**: Test generated code (generated tests cover that)
- ❌ **DON'T**: Duplicate generated test coverage

## Migration Strategy

**Prototype Phase - Clean Break (No Backwards Compatibility)**

### Step 1: Update TestGenerator
- Change all output paths to new co-located structure
- Remove old path logic entirely
- Update import path logic in generated tests

### Step 2: Update Configuration Files
- Update `vitest.config.ts` with new include paths
- Update `package.json` test scripts
- Update BootstrapGenerator vitest.config template

### Step 3: Regenerate & Clean
```bash
# Delete old test location
rm -rf apps/emergency-mgmt/tests/

# Regenerate with new structure
npm run generate:tests emergency-mgmt

# Verify tests work
cd apps/emergency-mgmt
npm test
```

**Benefits of Prototype Phase:**
- Clean implementation without legacy baggage
- No migration code to maintain
- Establish best practice from the start
- Simpler codebase

## Testing Strategy

### Test Execution

**Default Test Run (`npm test`):**
- Runs all unit tests (fast feedback)
- Includes: `generated/api/tests/unit/`, `generated/web/tests/unit/`, `custom/tests/unit/`
- Excludes: `*.integration.test.ts` (requires database)

**Integration Test Run (`npm run test:integration`):**
- Runs all integration tests (slower, requires DB)
- Includes: `generated/api/tests/integration/`, `custom/tests/integration/`
- Skips unit tests

**Domain-Specific Runs:**
```bash
npm run test:api        # API tests only
npm run test:ui         # UI tests only
npm run test:custom     # Custom tests only
```

### Test Isolation

- **Unit tests**: No shared state, can run in parallel
- **Integration tests**: Sequential (`maxForks: 1`) to avoid DB conflicts
- **Custom tests**: Follow same isolation rules

### Error Handling

**Missing Test Files:**
- If no tests in `generated/api/tests/` → Vitest passes with 0 tests (not an error)
- Valid for apps with only UI or only API

**Import Errors:**
- Generated test imports from `../routes/incidents`
- If file missing → test fails with clear error
- Root cause: Generator out of sync, regenerate fixes it

**Database Connection Failures:**
- Integration tests check DB in global-setup
- If connection fails → integration tests skipped with warning
- Unit tests continue (no DB dependency)

### Coverage Targets

- **Generated code**: 80%+ coverage expected
- **Custom code**: No hard target (varies by complexity)
- **Excludes**: migrations, test files, type definitions

### CI/CD Integration

```yaml
# GitHub Actions
- name: Run unit tests
  run: npm run test:unit

- name: Run integration tests
  run: npm run test:integration
  env:
    DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
```

## Benefits

### Architectural Consistency
- ✅ All generated code in `generated/` folder
- ✅ Clear separation: generated vs custom
- ✅ Follows established pattern library architecture

### Developer Experience
- ✅ Shorter import paths (co-location)
- ✅ Tests next to code they test
- ✅ Clear which tests are regenerated
- ✅ Safe space for custom tests

### Regeneration Safety
- ✅ `generated/` folder clearly overwritten on regeneration
- ✅ `custom/` folder preserved
- ✅ No ambiguity about what's safe to edit

### Maintainability
- ✅ No backwards compatibility code
- ✅ Clean implementation
- ✅ Easy to understand structure
- ✅ Domain-focused organization

## Trade-offs

### Accepted Trade-offs
- ⚠️ **Breaking change** - Old test locations invalid
- ⚠️ **Vitest config complexity** - Multiple include paths
- ⚠️ **Shared helpers split** - `tests-shared/` separate from domain tests

### Why Acceptable
- Prototype phase allows breaking changes
- Vitest config is one-time setup per app
- Shared helpers logically separate (used by both API and UI)

## Implementation Checklist

- [ ] Update TestGenerator output paths
- [ ] Update test import path logic
- [ ] Update BootstrapGenerator vitest.config template
- [ ] Update BootstrapGenerator package.json template
- [ ] Remove old test directory creation from bootstrap
- [ ] Regenerate emergency-mgmt app
- [ ] Delete old `apps/emergency-mgmt/tests/` folder
- [ ] Verify all tests pass
- [ ] Update platform tests that reference old structure
- [ ] Update CLAUDE.md documentation
- [ ] Commit changes

## Success Criteria

- ✅ All tests run successfully in new structure
- ✅ `npm test` runs unit tests only
- ✅ `npm run test:integration` runs integration tests
- ✅ Domain-specific test scripts work (`test:api`, `test:ui`)
- ✅ Custom tests can be added to `custom/tests/`
- ✅ Test coverage reporting works correctly
- ✅ Zero references to old `tests/` directory structure
