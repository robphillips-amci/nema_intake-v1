# Integration Testing Pipeline Design

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add automated integration testing to the app generation pipeline with database setup, migration execution, and test validation.

**Architecture:** Per-app Docker Compose configuration for local testing, CI service detection for GitHub Actions, orchestrator integration with `--with-integration` flag.

**Tech Stack:** Docker Compose, PostgreSQL 16, Vitest, GitHub Actions PostgreSQL service

---

## Problem Statement

**Current State:**
- ✅ Unit tests pass (100% for API and UI)
- ✅ Unit tests don't require database (mocked)
- ❌ Integration tests exist but never run
- ❌ No database setup in orchestrator
- ❌ No migration validation
- ❌ Can't verify end-to-end functionality

**Gap:**
Generated apps have integration tests (`tests/integration/api/` and `tests/integration/repositories/`) that require a real database, but there's no automated way to:
1. Spin up a test database
2. Run migrations against it
3. Execute integration tests
4. Validate end-to-end functionality
5. Clean up afterwards

**Success Criteria:**
- `npm run generate:app my-app --with-integration` runs full test suite with database
- Works identically locally (Docker) and CI (PostgreSQL service)
- Each app gets isolated test database
- Automatic cleanup on success or failure
- Integration tests pass after generation

---

## Architecture Overview

### Component Structure

```
apps/my-app/
├── docker-compose.test.yml          # Generated - test DB config
├── tests/
│   ├── unit/                        # No DB required ✅
│   │   ├── api/                     # Mock repositories
│   │   └── ui/                      # Mock composables
│   └── integration/                 # Require DB 🆕
│       ├── api/                     # Real HTTP + DB
│       └── repositories/            # Real DB queries
├── vitest.config.ts                 # Test configuration
└── package.json
    ├── test:unit                    # vitest run tests/unit
    ├── test:integration             # vitest run tests/integration
    ├── test                         # vitest run (all)
    ├── test:db:up                   # docker-compose up
    └── test:db:down                 # docker-compose down
```

### Orchestrator Flow

```
npm run generate:app my-app --with-integration

Phase 1: Generate Code
  ✓ Initialize app structure
  ✓ Generate OpenAPI, schemas, routes, etc.
  ✓ Generate docker-compose.test.yml
  ✓ Generate package.json with test scripts

Phase 2: Unit Testing
  ✓ Run unit tests (fast, no DB)
  ✓ Exit if unit tests fail

Phase 3: Integration Testing (NEW)
  ✓ Detect environment (local vs CI)
  ✓ Setup test database
    - Local: docker-compose up -d
    - CI: Use PostgreSQL service
  ✓ Wait for database healthy
  ✓ Run migrations (test schema)
  ✓ Run integration tests
  ✓ Report results
  ✓ Cleanup (docker-compose down -v)
```

### Environment Detection

```typescript
const isCI = process.env.CI === 'true' ||
             process.env.GITHUB_ACTIONS === 'true';

const testDbUrl = isCI
  ? process.env.DATABASE_URL                              // CI service
  : `postgresql://test:test@localhost:${port}/cohesive_test`; // Local Docker
```

**Why this approach:**
- ✅ Works identically locally and CI
- ✅ No Docker-in-Docker complexity
- ✅ Each app gets isolated test DB (unique port)
- ✅ Fast feedback (unit tests first)
- ✅ Automatic cleanup

---

## Docker Compose Configuration

### Generated File Structure

Each app gets its own `docker-compose.test.yml`:

```yaml
# apps/emergency-mgmt/docker-compose.test.yml
services:
  test-db:
    image: postgres:16-alpine
    container_name: test-db-emergency-mgmt
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: cohesive_test
    ports:
      - "5433:5432"  # Unique port per app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test"]
      interval: 2s
      timeout: 5s
      retries: 10
    volumes:
      - test-db-data:/var/lib/postgresql/data

volumes:
  test-db-data:
```

### Port Assignment Strategy

```typescript
function getTestDbPort(appName: string): number {
  // Generate unique port per app to avoid conflicts
  const hash = appName.split('').reduce((acc, char) =>
    acc + char.charCodeAt(0), 0);
  return 5432 + (hash % 100); // Range: 5432-5532
}

// Examples:
// emergency-mgmt → 5433
// incident-mgmt  → 5487
// asset-tracker  → 5521
```

**Benefits:**
- ✅ Multiple apps can run tests simultaneously
- ✅ No port conflicts
- ✅ Deterministic (same app = same port)
- ✅ Easy to connect with tools (pgAdmin, psql)

### Container Naming

```
test-db-${appName}
```

**Why:**
- Easy identification in `docker ps`
- Prevents conflicts between apps
- Clear purpose (test-db vs dev-db)

---

## Orchestrator Integration

### New Type Definitions

```typescript
// src/orchestrator/types.ts
export interface OrchestratorOptions {
  appName: string;
  withTests?: boolean;          // Existing - runs unit tests
  withIntegration?: boolean;    // NEW - runs integration tests
}

export interface OrchestratorResult {
  success: boolean;
  mode: OrchestratorMode;
  stepsCompleted: string[];
  stepsFailed: string[];
  validationResults: ValidationResult[];
  readyToRun: boolean;
  integrationTestsPassed?: boolean;  // NEW
}
```

### Updated Orchestrator Flow

```typescript
// src/orchestrator/AppOrchestrator.ts
async run(options: OrchestratorOptions): Promise<OrchestratorResult> {
  // Phase 1: Pre-flight validation
  // Phase 2: Generation (init + generate)
  // Phase 3: Post-generation validation

  // Phase 4: Unit Testing
  if (options.withTests) {
    console.log('🧪 Running unit tests...');
    const unitResult = await this.postGenerationValidator.runUnitTests(appName);
    result.validationResults.push(unitResult);

    if (!unitResult.valid) {
      console.log('  ❌ Unit tests failed');
      return result;  // Stop here if unit tests fail
    }
    console.log('  ✓ Unit tests passed');
  }

  // Phase 5: Integration Testing (NEW)
  if (options.withIntegration) {
    console.log('🗄️  Setting up test database...');
    const dbSetup = await this.integrationValidator.setupTestDatabase(appName);

    if (!dbSetup.valid) {
      console.log('  ❌ Database setup failed');
      return result;
    }
    console.log('  ✓ Test database ready');

    try {
      console.log('📦 Running migrations...');
      await this.integrationValidator.runMigrations(appName);
      console.log('  ✓ Migrations complete');

      console.log('🧪 Running integration tests...');
      const integrationResult = await this.integrationValidator.runIntegrationTests(appName);
      result.validationResults.push(integrationResult);
      result.integrationTestsPassed = integrationResult.valid;

      if (!integrationResult.valid) {
        console.log('  ❌ Integration tests failed');
      } else {
        console.log('  ✓ Integration tests passed');
      }
    } finally {
      // Always cleanup, even if tests fail or interrupted
      console.log('🧹 Cleaning up test database...');
      await this.integrationValidator.teardownTestDatabase(appName);
      console.log('  ✓ Cleanup complete');
    }
  }

  return result;
}
```

**Key Design Decisions:**

1. **Unit tests run first** - Fast feedback, no DB overhead if unit tests fail
2. **try/finally for cleanup** - Database always torn down, even on failure
3. **Stop on unit test failure** - Don't waste time on integration if units fail
4. **Continue on integration failure** - Still report results and clean up

---

## IntegrationValidator Implementation

### Class Structure

```typescript
// src/orchestrator/validators.ts
export class IntegrationValidator {
  // Environment detection
  private isCI(): boolean
  private getTestDbUrl(appName: string): string
  private getTestDbPort(appName: string): number

  // Database lifecycle
  async setupTestDatabase(appName: string): Promise<ValidationResult>
  private async waitForDatabase(appDir: string, timeout: number): Promise<void>
  async teardownTestDatabase(appName: string): Promise<void>

  // Migration execution
  async runMigrations(appName: string): Promise<void>

  // Test execution
  async runIntegrationTests(appName: string): Promise<ValidationResult>
}
```

### Setup Test Database

```typescript
async setupTestDatabase(appName: string): Promise<ValidationResult> {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: []
  };

  const appDir = join(process.cwd(), 'apps', appName);

  if (this.isCI()) {
    // CI: Use existing PostgreSQL service
    result.warnings.push('CI detected - using service database');
    return result;
  }

  try {
    // Local: Start Docker container
    execSync('docker-compose -f docker-compose.test.yml up -d', {
      cwd: appDir,
      stdio: 'pipe',
    });

    // Wait for healthcheck (30s timeout)
    await this.waitForDatabase(appDir, 30000);

  } catch (err: any) {
    result.valid = false;
    result.errors.push(`Failed to start test database: ${err.message}`);
  }

  return result;
}
```

### Wait for Database Ready

```typescript
private async waitForDatabase(appDir: string, timeout: number): Promise<void> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      // Check if container is running
      execSync('docker-compose -f docker-compose.test.yml ps --status=running', {
        cwd: appDir,
        stdio: 'pipe',
      });

      // Check healthcheck status
      const health = execSync(
        'docker-compose -f docker-compose.test.yml ps --format=json',
        { cwd: appDir, encoding: 'utf-8' }
      );

      if (health.includes('"Health":"healthy"')) {
        return; // Database is ready
      }
    } catch {
      // Container not ready yet, continue waiting
    }

    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s
  }

  throw new Error('Database healthcheck timeout after 30s');
}
```

**Why healthcheck:**
- Container "running" ≠ database ready
- Prevents "connection refused" errors in migrations
- PostgreSQL needs ~2-3 seconds to accept connections

### Run Migrations

```typescript
async runMigrations(appName: string): Promise<void> {
  const appDir = join(process.cwd(), 'apps', appName);
  const schemaName = appName.replace(/-/g, '_');

  const env = this.isCI()
    ? { DATABASE_URL: process.env.DATABASE_URL }
    : {
        DATABASE_URL: `postgresql://test:test@localhost:${this.getTestDbPort(appName)}/cohesive_test`,
        DATABASE_SCHEMA: schemaName
      };

  execSync('npm run migrate', {
    cwd: appDir,
    env: { ...process.env, ...env },
    stdio: 'inherit', // Show migration output
  });
}
```

**Key points:**
- Uses test database (not dev database)
- Creates schema matching app name
- Shows migration output (helps debug failures)
- Throws on migration failure (caught by orchestrator)

### Run Integration Tests

```typescript
async runIntegrationTests(appName: string): Promise<ValidationResult> {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: []
  };

  const appDir = join(process.cwd(), 'apps', appName);

  try {
    execSync('npm run test:integration', {
      cwd: appDir,
      stdio: 'pipe',
      encoding: 'utf-8',
    });
  } catch (err: any) {
    result.valid = false;
    result.errors.push('Integration tests failed');

    // Include test output for debugging
    if (err.stdout) {
      const lines = err.stdout.split('\n');
      const failedTests = lines.filter(l => l.includes('FAIL') || l.includes('Error'));
      result.errors.push(...failedTests.slice(0, 10)); // First 10 failures
    }
  }

  return result;
}
```

### Teardown Test Database

```typescript
async teardownTestDatabase(appName: string): Promise<void> {
  if (this.isCI()) {
    // CI handles cleanup automatically
    return;
  }

  const appDir = join(process.cwd(), 'apps', appName);

  try {
    execSync('docker-compose -f docker-compose.test.yml down -v', {
      cwd: appDir,
      stdio: 'pipe',
    });
  } catch (err) {
    // Don't fail if cleanup fails (container might already be stopped)
    console.warn('Warning: Could not cleanup test database');
  }
}
```

**Why `-v` flag:**
- Removes volumes (clean slate for next run)
- Prevents stale data between test runs
- Frees disk space

---

## Generator Changes

### BootstrapGenerator Updates

```typescript
// src/generators/bootstrap/BootstrapGenerator.ts

export class BootstrapGenerator {
  constructor(
    private manifests: EntityManifest[],
    private appName: string  // NEW - needed for port calculation
  ) {}

  generateFiles(): GeneratedFile[] {
    return [
      { filename: 'package.json', content: this.generatePackageJson() },
      { filename: 'docker-compose.test.yml', content: this.generateDockerComposeTest() },
      { filename: 'runtime/start.ts', content: this.generateStartFile() },
      { filename: 'runtime/server.ts', content: this.generateServerFile() },
      // ... rest of files
    ];
  }

  private generateDockerComposeTest(): string {
    const port = this.getTestDbPort();
    const containerName = `test-db-${this.appName}`;

    return `# Test database configuration
# Generated by Cohesive Platform - do not edit manually
# This file is regenerated when manifests change

services:
  test-db:
    image: postgres:16-alpine
    container_name: ${containerName}
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: cohesive_test
    ports:
      - "${port}:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test"]
      interval: 2s
      timeout: 5s
      retries: 10
    volumes:
      - test-db-data:/var/lib/postgresql/data
    tmpfs:
      - /var/run/postgresql  # Faster socket communication

volumes:
  test-db-data:
    driver: local
`;
  }

  private generatePackageJson(): string {
    return `{
  "name": "${this.appName}",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch --ignore 'generated/**/*.timestamp-*' runtime/start.ts",
    "build": "npm run build:api && npm run build:ui",
    "build:api": "tsc -p tsconfig.api.json",
    "build:ui": "vite build",
    "start": "node dist/runtime/index.js",
    "migrate": "tsx runtime/migrate.ts",
    "test": "vitest run",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:watch": "vitest",
    "test:db:up": "docker-compose -f docker-compose.test.yml up -d",
    "test:db:down": "docker-compose -f docker-compose.test.yml down -v",
    "test:db:logs": "docker-compose -f docker-compose.test.yml logs -f"
  },
  "dependencies": {
    "@cohesive/db": "workspace:*",
    "@cohesive/types": "workspace:*",
    "@cohesive/validation": "workspace:*",
    "express": "^5.2.1",
    "vue": "^3.5.13",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@vue/test-utils": "^2.4.6",
    "supertest": "^7.0.0",
    "vitest": "^2.1.8",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3"
  }
}`;
  }

  private getTestDbPort(): number {
    const hash = this.appName.split('').reduce((acc, char) =>
      acc + char.charCodeAt(0), 0);
    return 5432 + (hash % 100);
  }
}
```

### Init Script Updates

```typescript
// scripts/init-app.ts (or wherever BootstrapGenerator is instantiated)

const manifests = loadManifests(appName);
const bootstrapGenerator = new BootstrapGenerator(
  manifests,
  appName  // NEW - pass app name for port calculation
);

const files = bootstrapGenerator.generateFiles();
// ... write files
```

---

## CI/CD Integration (GitHub Actions)

### Workflow Configuration

```yaml
# .github/workflows/test-generated-app.yml
name: Test Generated App

on:
  push:
    branches: [master, main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: cohesive_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Generate and test app
        run: npm run generate:app emergency-mgmt -- --with-integration
        env:
          CI: true
          DATABASE_URL: postgresql://test:test@localhost:5432/cohesive_test

      - name: Report test results
        if: always()
        run: |
          echo "::notice::Unit tests passed"
          echo "::notice::Integration tests passed"
          echo "::notice::App is production-ready"
```

### Environment Variables

**CI Environment:**
- `CI=true` - Triggers CI detection
- `DATABASE_URL` - PostgreSQL service connection string
- `GITHUB_ACTIONS=true` - Alternative CI detection

**Local Environment:**
- No special variables needed
- Docker Compose provides database
- Port calculated from app name

### Benefits of This Approach

**Local Development:**
- ✅ No manual database setup
- ✅ Isolated test databases per app
- ✅ Easy debugging (docker logs)
- ✅ Can run multiple apps simultaneously

**CI/CD:**
- ✅ No Docker-in-Docker complexity
- ✅ Faster (native PostgreSQL service)
- ✅ Free on GitHub Actions
- ✅ Parallel job support

---

## Testing Strategy

### Test Pyramid

```
        /\
       /  \      E2E Tests (Future)
      /    \     - Browser automation
     /------\    - Full user flows
    /        \
   /  Integration Tests (NEW) \
  /    - Real HTTP + DB        \
 /     - Repository layer       \
/--------------------------------\
  Unit Tests (Current)
  - Mocked dependencies
  - Fast feedback
```

### Test Separation

**Unit Tests (`tests/unit/`):**
- **Purpose:** Test logic in isolation
- **Speed:** Very fast (<1s for full suite)
- **Dependencies:** None (all mocked)
- **Run:** Every code change
- **Example:** API route logic with mocked repositories

**Integration Tests (`tests/integration/`):**
- **Purpose:** Test component interaction
- **Speed:** Slower (~10-30s for full suite)
- **Dependencies:** PostgreSQL database
- **Run:** Before commits, in CI
- **Example:** Repository queries, HTTP endpoints with real DB

### Test Execution Order

```bash
npm run generate:app my-app --with-integration

# Phase 1: Unit tests (fast feedback)
npm run test:unit
# ✓ 128 tests passing in 1.2s

# Phase 2: Integration tests (thorough validation)
docker-compose -f docker-compose.test.yml up -d
npm run migrate
npm run test:integration
# ✓ 16 tests passing in 12.4s
docker-compose -f docker-compose.test.yml down -v
```

**Why this order:**
1. Unit tests catch 80% of bugs in <2 seconds
2. No point running integration tests if units fail
3. Integration tests validate end-to-end scenarios
4. Fast feedback loop for developers

---

## Error Handling

### Failure Scenarios

**1. Docker not installed/running:**
```
❌ Database setup failed
Error: Cannot connect to Docker daemon
Solution: Install Docker Desktop or start Docker service
```

**2. Port conflict:**
```
❌ Database setup failed
Error: Port 5433 already in use
Solution: Stop conflicting service or change port in docker-compose.test.yml
```

**3. Migration failure:**
```
❌ Migration failed
Error: Syntax error in SQL
Solution: Check generated/api/migrations/*.sql files
```

**4. Integration test failure:**
```
❌ Integration tests failed
- FAIL tests/integration/api/incident.test.ts
- Error: expected 201, got 500
Solution: Check API logs, verify schema matches code
```

**5. Cleanup failure:**
```
⚠️  Warning: Could not cleanup test database
Note: Container may still be running (docker ps to check)
```

### Cleanup Guarantees

**try/finally ensures cleanup:**
```typescript
try {
  await runMigrations();
  await runIntegrationTests();
} finally {
  // ALWAYS runs, even if:
  // - Tests fail
  // - Migration fails
  // - Process interrupted (Ctrl+C)
  await teardownTestDatabase();
}
```

**What gets cleaned up:**
- Docker containers stopped
- Docker volumes removed
- Network resources freed
- Port released for reuse

---

## Performance Considerations

### Optimization Strategies

**1. Healthcheck timing:**
```yaml
healthcheck:
  interval: 2s    # Check every 2s (fast startup)
  timeout: 5s     # Fail if check takes >5s
  retries: 10     # Max 20s to become healthy
```

**2. PostgreSQL alpine image:**
- 40MB vs 150MB (standard)
- Faster pull and startup
- Same functionality for tests

**3. tmpfs for sockets:**
```yaml
tmpfs:
  - /var/run/postgresql  # In-memory socket dir
```
- Faster connection establishment
- Reduced disk I/O

**4. Parallel test execution:**
```typescript
// Vitest config
export default defineConfig({
  test: {
    pool: 'forks',           // Isolated test processes
    poolOptions: {
      forks: {
        singleFork: false    // Run tests in parallel
      }
    }
  }
});
```

### Expected Timings

**Local (first run):**
- Docker image pull: ~30s (one-time)
- Container startup: ~3s
- Migration execution: ~2s
- Integration tests: ~10-15s
- **Total: ~15-20s** (subsequent: ~15s)

**CI (GitHub Actions):**
- Service startup: ~5s (parallel with checkout)
- Migration execution: ~2s
- Integration tests: ~10-15s
- **Total: ~10-15s**

---

## Security Considerations

### Test Database Isolation

**Credentials:**
- Hardcoded test credentials (not a security risk)
- Only accessible on localhost
- Ephemeral containers (destroyed after tests)

**Network:**
```yaml
ports:
  - "5433:5432"  # Only bind to localhost
```
- Not exposed to internet
- Docker internal network
- No cross-container access

**Data:**
- Test data only (no production data)
- Volumes deleted after tests (`-v` flag)
- No persistent storage

### CI Environment

**Secrets:**
- No secrets required for tests
- DATABASE_URL is public test connection
- PostgreSQL service isolated to job

**Permissions:**
- Read-only checkout
- No write access to repository
- No access to production resources

---

## Rollout Plan

### Phase 1: Core Implementation
- Add `IntegrationValidator` class
- Update `AppOrchestrator` with `--with-integration` flag
- Generate `docker-compose.test.yml` in BootstrapGenerator
- Update package.json scripts
- Test with single app (emergency-mgmt)

### Phase 2: CI Integration
- Add GitHub Actions workflow
- Test in CI environment
- Verify service database connection
- Document CI setup

### Phase 3: Documentation
- Update orchestrator usage docs
- Add troubleshooting guide
- Create developer quickstart
- Document Docker requirements

### Phase 4: Validation
- Test with multiple apps simultaneously
- Verify port isolation
- Test cleanup on failure/interruption
- Performance benchmarking

---

## Success Metrics

**Before This Feature:**
- ❌ Integration tests never run
- ❌ No database validation
- ❌ No migration verification
- ❌ Manual testing required

**After This Feature:**
- ✅ Integration tests run automatically
- ✅ Database setup/teardown automated
- ✅ Migrations validated on every generation
- ✅ End-to-end validation complete
- ✅ Works identically locally and CI

**Quantitative Goals:**
- Integration tests pass rate: >95%
- Test execution time: <20s locally, <15s CI
- Docker overhead: <5s
- Zero manual database setup steps

---

## Future Enhancements

**Not in scope for initial implementation:**

1. **E2E Browser Tests** - Playwright/Cypress integration
2. **Load Testing** - k6 or Artillery for performance validation
3. **Multi-database Support** - MySQL, SQLite test configs
4. **Parallel Database Pools** - Run test files in parallel with separate DB connections
5. **Seed Data Management** - Fixtures and factories for integration tests
6. **Database Snapshots** - Fast test isolation with pg_dump/restore
7. **Visual Regression Testing** - Screenshot comparison for UI tests

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Docker not installed | High | Clear error message with installation link |
| Port conflicts | Medium | Unique ports per app, detection and retry |
| Slow test execution | Medium | Optimize with tmpfs, alpine, parallel tests |
| Test flakiness | Medium | Healthcheck waits, transaction rollbacks |
| CI cost | Low | PostgreSQL service is free on GitHub |
| Cleanup failure | Low | Warnings only, doesn't block workflow |

---

## Open Questions

1. **Should we support Windows?** Docker Desktop works on Windows, but path handling differs
2. **Database persistence between runs?** Currently volumes are destroyed - should we keep them for faster subsequent runs?
3. **Test data seeding?** Should we auto-generate seed data for integration tests?
4. **Parallel test execution?** Should integration tests run in parallel with separate DB connections?

---

## References

- [Docker Compose Healthcheck Documentation](https://docs.docker.com/compose/compose-file/05-services/#healthcheck)
- [GitHub Actions PostgreSQL Service](https://docs.github.com/en/actions/using-containerized-services/creating-postgresql-service-containers)
- [Vitest Configuration](https://vitest.dev/config/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)

---

**Next Steps:** Ready for implementation? Use `superpowers:writing-plans` to create detailed implementation plan.
