# Integration Testing Guide

## Overview

The Cohesive platform includes an automated integration testing pipeline that validates the entire application generation workflow: from entity manifests through code generation to running applications with real database operations.

**What gets tested:**
- Entity manifest loading and validation
- Code generation (routes, schemas, migrations, repositories, UI)
- Database migration execution
- Application server startup
- CRUD API operations (Create, Read, Update, Delete)
- Database query correctness
- Type safety and validation

**Architecture:** Each generated app gets its own PostgreSQL schema and isolated test environment with dedicated ports.

For detailed architecture and design decisions, see: [docs/plans/2026-02-05-integration-testing-pipeline-design.md](plans/2026-02-05-integration-testing-pipeline-design.md)

---

## Local Development

### Prerequisites

- PostgreSQL 14+ running locally
- Node.js 18+ and npm
- All workspace dependencies installed (`npm install` in repo root)

### Setup

1. **Create test database:**
   ```bash
   createdb cohesive_test
   ```

2. **Configure environment:**
   ```bash
   # Create .env.test in repo root
   echo "TEST_DATABASE_URL=postgresql://localhost:5432/cohesive_test" > .env.test
   ```

3. **Run integration tests:**
   ```bash
   npm run test:integration
   ```

### Commands

```bash
# Run all integration tests
npm run test:integration

# Run with verbose output
npm run test:integration -- --verbose

# Run specific test file
npm run test:integration -- apps/emergency-mgmt/tests/integration/app.test.ts

# Watch mode (re-run on changes)
npm run test:integration -- --watch
```

---

## Port Assignment

Each generated app receives a unique test port to avoid conflicts when running tests in parallel.

**Port allocation:**
- Base port: `9000`
- App port = `9000 + app_index`
- Examples:
  - `emergency-mgmt` → port `9001`
  - `customer-service` → port `9002`
  - `inventory-mgmt` → port `9003`

**How it works:**
- Test generator creates `apps/{app}/tests/testSetup.ts` with `TEST_PORT` constant
- GlobalSetup uses this port for server startup
- Tests import `TEST_PORT` for API calls

**Port conflicts:**
If you see `EADDRINUSE` errors, check:
```bash
# Find process using port
lsof -i :9001

# Kill if needed
kill -9 <PID>
```

---

## Database Configuration

### Schema Isolation

Each app gets its own PostgreSQL schema:
- Schema name = app name (e.g., `emergency_mgmt`)
- All tables, indexes, constraints scoped to app schema
- No cross-app contamination

**Migration example:**
```sql
-- Generated migration for emergency-mgmt app
CREATE SCHEMA IF NOT EXISTS emergency_mgmt;
SET search_path TO emergency_mgmt;

CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Database Lifecycle

**GlobalSetup (before all tests):**
1. Drop schema if exists (`DROP SCHEMA IF EXISTS {app} CASCADE`)
2. Create fresh schema
3. Run all migrations in `apps/{app}/generated/api/migrations/*.sql`
4. Start application server

**GlobalTeardown (after all tests):**
1. Stop application server
2. Close database connections
3. Drop schema (`DROP SCHEMA {app} CASCADE`)

**Between tests:**
- Schema persists
- Data accumulates
- Use transactions or cleanup in afterEach if needed

---

## CI/CD Integration

### GitHub Actions

Integration tests run automatically on every push/PR via `.github/workflows/integration-tests.yml`.

**Workflow steps:**
1. Start PostgreSQL service container
2. Install dependencies (`npm install`)
3. Build shared packages (`npm run build:packages`)
4. Run tests (`npm run test:integration`)

**Service container configuration:**
```yaml
services:
  postgres:
    image: postgres:14
    env:
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: cohesive_test
    options: >-
      --health-cmd pg_isready
      --health-interval 10s
      --health-timeout 5s
      --health-retries 5
```

**Environment variables in CI:**
```yaml
env:
  TEST_DATABASE_URL: postgresql://postgres:postgres@localhost:5432/cohesive_test
  NODE_ENV: test
```

### Debugging CI Failures

**View logs:**
- GitHub Actions → Workflow run → "Run integration tests" step
- Look for stack traces, database errors, port conflicts

**Common issues:**
- Database connection timeout → Check service health
- Port conflicts → Ensure unique ports per app
- Migration failures → Check SQL syntax, schema isolation
- Import errors → Verify build:packages step completed

---

## Generating Apps with Integration Tests

### With Integration Tests (Default)

```bash
# Initialize app with integration test support
npm run init-app my-app

# Creates:
# - apps/my-app/tests/integration/app.test.ts
# - apps/my-app/tests/testSetup.ts
# - apps/my-app/tests/globalSetup.ts
# - apps/my-app/tests/globalTeardown.ts
```

### Without Integration Tests

If you only want unit tests for repositories/UI:

```bash
# Generate without integration tests
npm run init-app my-app --no-integration

# Or manually delete:
rm -rf apps/my-app/tests/integration/
rm apps/my-app/tests/globalSetup.ts
rm apps/my-app/tests/globalTeardown.ts
```

---

## Writing Integration Tests

### Test Structure

```typescript
// apps/my-app/tests/integration/app.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import axios from 'axios';
import { TEST_PORT } from '../testSetup';

const API_BASE = `http://localhost:${TEST_PORT}/api`;

describe('MyApp Integration Tests', () => {
  describe('Entity CRUD Operations', () => {
    let createdId: string;

    it('should create entity', async () => {
      const response = await axios.post(`${API_BASE}/entities`, {
        name: 'Test Entity',
        status: 'active',
      });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      createdId = response.data.id;
    });

    it('should read entity', async () => {
      const response = await axios.get(`${API_BASE}/entities/${createdId}`);
      expect(response.status).toBe(200);
      expect(response.data.name).toBe('Test Entity');
    });

    it('should list entities', async () => {
      const response = await axios.get(`${API_BASE}/entities`);
      expect(response.status).toBe(200);
      expect(response.data.items).toBeInstanceOf(Array);
      expect(response.data.items.length).toBeGreaterThan(0);
    });

    it('should update entity', async () => {
      const response = await axios.put(`${API_BASE}/entities/${createdId}`, {
        status: 'completed',
      });
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('completed');
    });

    it('should delete entity', async () => {
      const response = await axios.delete(`${API_BASE}/entities/${createdId}`);
      expect(response.status).toBe(204);
    });
  });
});
```

### Testing Relationships

```typescript
describe('Related Entities', () => {
  it('should handle foreign key relationships', async () => {
    // Create parent
    const parent = await axios.post(`${API_BASE}/teams`, {
      name: 'Alpha Team',
    });

    // Create child with reference
    const child = await axios.post(`${API_BASE}/responders`, {
      name: 'John Doe',
      team_id: parent.data.id,
    });

    expect(child.data.team_id).toBe(parent.data.id);

    // Verify relationship
    const team = await axios.get(`${API_BASE}/teams/${parent.data.id}`);
    expect(team.data.responders).toContainEqual(
      expect.objectContaining({ id: child.data.id })
    );
  });
});
```

### Testing Validation

```typescript
describe('Validation', () => {
  it('should reject invalid data', async () => {
    try {
      await axios.post(`${API_BASE}/entities`, {
        // Missing required field
        status: 'active',
      });
      expect.fail('Should have thrown validation error');
    } catch (error) {
      expect(error.response.status).toBe(400);
      expect(error.response.data.error).toContain('name');
    }
  });

  it('should enforce enum constraints', async () => {
    try {
      await axios.post(`${API_BASE}/entities`, {
        name: 'Test',
        status: 'invalid_status',
      });
      expect.fail('Should have thrown validation error');
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });
});
```

### Testing Pagination

```typescript
describe('Pagination', () => {
  it('should support limit and offset', async () => {
    // Create test data
    for (let i = 0; i < 25; i++) {
      await axios.post(`${API_BASE}/entities`, {
        name: `Entity ${i}`,
        status: 'active',
      });
    }

    // Test pagination
    const page1 = await axios.get(`${API_BASE}/entities?limit=10&offset=0`);
    expect(page1.data.items.length).toBe(10);
    expect(page1.data.total).toBeGreaterThanOrEqual(25);

    const page2 = await axios.get(`${API_BASE}/entities?limit=10&offset=10`);
    expect(page2.data.items.length).toBe(10);
    expect(page2.data.items[0].id).not.toBe(page1.data.items[0].id);
  });
});
```

---

## Troubleshooting

### Database Connection Errors

**Error:** `ECONNREFUSED localhost:5432`

**Solution:**
```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS)
brew services start postgresql@14

# Start PostgreSQL (Linux)
sudo systemctl start postgresql

# Verify connection
psql -h localhost -U postgres -d cohesive_test
```

### Migration Failures

**Error:** `relation "incidents" already exists`

**Solution:**
```bash
# Drop schema and re-run
psql -h localhost -U postgres -d cohesive_test -c "DROP SCHEMA IF EXISTS emergency_mgmt CASCADE;"

# Re-run tests (GlobalSetup will recreate)
npm run test:integration
```

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::9001`

**Solution:**
```bash
# Find process
lsof -i :9001

# Kill process
kill -9 <PID>

# Or use different port
# Edit apps/{app}/tests/testSetup.ts:
export const TEST_PORT = 9010; // Use different port
```

### Server Not Starting

**Error:** `Timeout waiting for server to start`

**Check:**
1. Database is accessible
2. Migrations ran successfully
3. Port is available
4. Check server logs in GlobalSetup output

**Debug:**
```typescript
// In globalSetup.ts, add logging:
console.log('Migration output:', migrationResult);
console.log('Server output:', serverProcess.stdout);
```

### Test Flakiness

**Issue:** Tests pass/fail randomly

**Common causes:**
1. **Race conditions** → Add proper awaits
2. **Shared state** → Use unique data per test
3. **Timing issues** → Increase server startup timeout

**Solution:**
```typescript
// Use unique identifiers
it('should create entity', async () => {
  const uniqueName = `Entity-${Date.now()}-${Math.random()}`;
  await axios.post(`${API_BASE}/entities`, { name: uniqueName });
});

// Clean up after tests
afterEach(async () => {
  // Delete test data
  await axios.delete(`${API_BASE}/entities`);
});
```

### Import Errors

**Error:** `Cannot find module '@cohesive/db'`

**Solution:**
```bash
# Build shared packages
npm run build:packages

# Reinstall dependencies
npm install

# Check workspace links
npm ls @cohesive/db
```

---

## Best Practices

### 1. Test Isolation

- Use unique identifiers for test data
- Clean up created resources
- Avoid hardcoded IDs

### 2. Meaningful Assertions

```typescript
// ❌ Weak
expect(response.status).toBe(200);

// ✅ Strong
expect(response.status).toBe(200);
expect(response.data).toMatchObject({
  id: expect.any(String),
  name: 'Expected Name',
  status: 'active',
  created_at: expect.any(String),
});
```

### 3. Error Cases

Test both happy and sad paths:
```typescript
describe('Error Handling', () => {
  it('should return 404 for non-existent entity', async () => {
    try {
      await axios.get(`${API_BASE}/entities/00000000-0000-0000-0000-000000000000`);
      expect.fail('Should have thrown 404');
    } catch (error) {
      expect(error.response.status).toBe(404);
    }
  });
});
```

### 4. Setup/Teardown

```typescript
describe('Entity Tests', () => {
  let testEntityId: string;

  beforeAll(async () => {
    // One-time setup
    const response = await axios.post(`${API_BASE}/entities`, {...});
    testEntityId = response.data.id;
  });

  afterAll(async () => {
    // Cleanup
    await axios.delete(`${API_BASE}/entities/${testEntityId}`);
  });
});
```

---

## Architecture Reference

### Generated Test Structure

```
apps/{app}/
├── tests/
│   ├── integration/
│   │   └── app.test.ts          # Main integration tests
│   ├── globalSetup.ts           # Schema + migration + server startup
│   ├── globalTeardown.ts        # Server shutdown + schema cleanup
│   └── testSetup.ts             # Port + database config
├── generated/
│   └── api/
│       ├── migrations/*.sql     # Applied by globalSetup
│       ├── routes/*.ts          # Loaded by server
│       └── schemas/*.ts         # Validation layer
└── runtime/
    ├── start.ts                 # Server entry point
    └── database.ts              # Connection pool
```

### Test Execution Flow

1. **Vitest starts** → Loads `globalSetup.ts`
2. **GlobalSetup:**
   - Drop existing schema
   - Create fresh schema
   - Run migrations
   - Start server on `TEST_PORT`
   - Wait for health check
3. **Tests run** → Make HTTP requests to server
4. **Vitest exits** → Loads `globalTeardown.ts`
5. **GlobalTeardown:**
   - Stop server
   - Close DB connections
   - Drop schema

### Key Files

| File | Purpose |
|------|---------|
| `src/generators/test-generator.ts` | Generates test files |
| `src/cli/generate-tests.ts` | CLI for test generation |
| `.github/workflows/integration-tests.yml` | CI automation |
| `vitest.config.integration.ts` | Vitest configuration |
| `apps/{app}/tests/testSetup.ts` | Port + DB config |

---

## FAQ

**Q: Can I run multiple apps' tests in parallel?**

A: Yes, each app has its own port and schema. Vitest runs them in parallel by default.

**Q: How do I debug a failing test?**

A: Add `console.log()` statements, or run with `--reporter=verbose` flag:
```bash
npm run test:integration -- --reporter=verbose
```

**Q: Can I test custom business logic?**

A: Yes, add tests to `apps/{app}/tests/custom/` for hooks and validators:
```typescript
// apps/my-app/tests/custom/hooks.test.ts
import { beforeCreate } from '../../custom/hooks/incidents';

describe('Custom Hooks', () => {
  it('should validate priority escalation', async () => {
    // Test your custom logic
  });
});
```

**Q: How do I test authentication?**

A: Add auth middleware tests:
```typescript
describe('Authentication', () => {
  it('should reject unauthenticated requests', async () => {
    try {
      await axios.get(`${API_BASE}/entities`);
      expect.fail('Should require auth');
    } catch (error) {
      expect(error.response.status).toBe(401);
    }
  });

  it('should accept valid token', async () => {
    const response = await axios.get(`${API_BASE}/entities`, {
      headers: { Authorization: 'Bearer valid_token' }
    });
    expect(response.status).toBe(200);
  });
});
```

**Q: What's the difference between integration and unit tests?**

A:
- **Unit tests** (`apps/{app}/tests/repositories/*.test.ts`) → Test individual repositories with mock data
- **Integration tests** (`apps/{app}/tests/integration/*.test.ts`) → Test entire stack with real database and HTTP

---

## Additional Resources

- [Integration Testing Pipeline Design](plans/2026-02-05-integration-testing-pipeline-design.md)
- [Test Generator Source](../src/generators/test-generator.ts)
- [Vitest Documentation](https://vitest.dev/)
- [Emergency Management Example](../apps/emergency-mgmt/tests/integration/app.test.ts)

---

**Last Updated:** 2026-02-05
**Status:** Production Ready
**Test Coverage:** 396 passing tests (29 generator tests, 367 platform tests)
