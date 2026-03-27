# E2E Testing Architecture Design

**Date:** 2026-02-04
**Status:** ✅ Approved
**Author:** Claude Code (Systematic Debugging + Brainstorming Skills)

---

## Purpose

This design addresses critical test coverage gaps identified during the array field bug investigation. The existing test suite (507 tests) covers individual components but misses full data persistence lifecycles. E2E tests will verify the complete roundtrip: UI → API → Database → API → UI.

**Key Gap Being Addressed:**
Current tests don't catch runtime type coercion issues (e.g., arrays stored as TEXT becoming strings on retrieval). E2E tests will verify data type fidelity through the entire stack.

---

## Architecture Overview

### Two-Tier Testing Strategy

**Tier 1: API-Level E2E Tests (Fast, Comprehensive)**
- Test all 8 entities: Documents, DocumentVersions, Incidents, IncidentUpdates, Locations, Resources, Responders, Teams
- Full CRUD operations with database verification
- Type fidelity checks (array fields, enums, relationships)
- Pagination and filtering
- Fast execution (~100-200ms per test)

**Tier 2: Browser E2E Tests (Slow, Business-Critical)**
- Test critical user workflows only
- End-to-end interaction verification
- Focus on 2-3 key business processes
- Slower execution (~2-5s per test)

### Test Structure

```
tests/e2e/
├── api/                              # Tier 1: Fast API tests
│   ├── documents.e2e.test.ts         # 8 entities × 5-8 tests each
│   ├── documentversions.e2e.test.ts
│   ├── incidents.e2e.test.ts
│   ├── incidentupdates.e2e.test.ts
│   ├── locations.e2e.test.ts
│   ├── resources.e2e.test.ts
│   ├── responders.e2e.test.ts
│   └── teams.e2e.test.ts
├── browser/                          # Tier 2: Critical workflows
│   ├── incident-workflow.e2e.test.ts # Create → Assign → Update → Escalate
│   └── document-workflow.e2e.test.ts # Draft → Version → Review → Publish
├── fixtures/
│   ├── testData.ts                   # Test data factories
│   └── dbHelpers.ts                  # Database setup/cleanup
└── playwright.config.ts              # Playwright configuration
```

---

## API-Level E2E Tests (Tier 1)

### Test Pattern for Each Entity

**Standard Test Suite (5-8 tests per entity):**

```typescript
// tests/e2e/api/incidents.e2e.test.ts
import request from 'supertest';
import { app } from '../../../apps/emergency-mgmt/runtime/server';
import { setupTestDatabase, cleanupTestDatabase, clearTable } from '../fixtures/dbHelpers';
import { createTestIncident } from '../fixtures/testData';

describe('Incidents E2E', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await cleanupTestDatabase();
  });

  beforeEach(async () => {
    await clearTable('incidents');
  });

  // TEST 1: Create + Verify Database Persistence
  it('should create incident and persist to database', async () => {
    const incidentData = createTestIncident();

    // Create via API
    const createResponse = await request(app)
      .post('/api/incidents')
      .send(incidentData)
      .expect(201);

    const createdId = createResponse.body.id;

    // Fetch from database directly
    const fetchResponse = await request(app)
      .get(`/api/incidents/${createdId}`)
      .expect(200);

    // Verify all fields match
    expect(fetchResponse.body).toMatchObject({
      title: incidentData.title,
      status: incidentData.status,
      priority: incidentData.priority,
      description: incidentData.description,
    });

    // Verify audit fields were created
    expect(fetchResponse.body.created_at).toBeDefined();
    expect(fetchResponse.body.updated_at).toBeDefined();
  });

  // TEST 2: Read Operations
  it('should fetch all incidents with pagination', async () => {
    // Create test data
    await request(app).post('/api/incidents').send(createTestIncident());
    await request(app).post('/api/incidents').send(createTestIncident());
    await request(app).post('/api/incidents').send(createTestIncident());

    // Fetch with pagination
    const response = await request(app)
      .get('/api/incidents')
      .query({ page: 1, limit: 2 })
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta.total).toBe(3);
    expect(response.body.meta.page).toBe(1);
    expect(response.body.meta.totalPages).toBe(2);
  });

  // TEST 3: Update Operations
  it('should update incident and reflect changes in database', async () => {
    // Create
    const createResponse = await request(app)
      .post('/api/incidents')
      .send(createTestIncident())
      .expect(201);

    const incidentId = createResponse.body.id;

    // Update
    await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({ status: 'in-progress', priority: 'high' })
      .expect(200);

    // Verify changes persisted
    const fetchResponse = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .expect(200);

    expect(fetchResponse.body.status).toBe('in-progress');
    expect(fetchResponse.body.priority).toBe('high');
    expect(fetchResponse.body.updated_at).not.toBe(fetchResponse.body.created_at);
  });

  // TEST 4: Delete Operations
  it('should delete incident from database', async () => {
    // Create
    const createResponse = await request(app)
      .post('/api/incidents')
      .send(createTestIncident())
      .expect(201);

    const incidentId = createResponse.body.id;

    // Delete
    await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .expect(204);

    // Verify deletion
    await request(app)
      .get(`/api/incidents/${incidentId}`)
      .expect(404);
  });

  // TEST 5: Array Field Type Fidelity (Critical for array bug fix)
  it('should persist and retrieve array fields as arrays', async () => {
    // Create with array fields
    const createResponse = await request(app)
      .post('/api/incidents')
      .send({
        ...createTestIncident(),
        tags: ['emergency', 'priority', 'medical'],
      })
      .expect(201);

    const incidentId = createResponse.body.id;

    // Fetch and verify array came back as array
    const fetchResponse = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .expect(200);

    expect(Array.isArray(fetchResponse.body.tags)).toBe(true);
    expect(fetchResponse.body.tags).toEqual(['emergency', 'priority', 'medical']);
  });

  // TEST 6: Enum Field Validation
  it('should validate enum fields', async () => {
    // Valid enum value
    await request(app)
      .post('/api/incidents')
      .send({ ...createTestIncident(), status: 'open' })
      .expect(201);

    // Invalid enum value
    await request(app)
      .post('/api/incidents')
      .send({ ...createTestIncident(), status: 'invalid-status' })
      .expect(400);
  });

  // TEST 7: Filtering
  it('should filter incidents by status', async () => {
    // Create test data with different statuses
    await request(app).post('/api/incidents').send({ ...createTestIncident(), status: 'open' });
    await request(app).post('/api/incidents').send({ ...createTestIncident(), status: 'in-progress' });
    await request(app).post('/api/incidents').send({ ...createTestIncident(), status: 'open' });

    // Filter by status
    const response = await request(app)
      .get('/api/incidents')
      .query({ status: 'open' })
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.data.every((i: any) => i.status === 'open')).toBe(true);
  });

  // TEST 8: Required Field Validation
  it('should reject creation without required fields', async () => {
    await request(app)
      .post('/api/incidents')
      .send({ description: 'Missing title and status' })
      .expect(400);
  });
});
```

### Entity-Specific Tests

**Responders (array field focus):**
```typescript
it('should persist certifications and specialties as arrays', async () => {
  const responderData = {
    name: 'Jane Doe',
    certifications: ['EMT', 'Paramedic', 'CPR Instructor'],
    specialties: ['Trauma', 'Cardiac', 'Pediatric'],
  };

  const createResponse = await request(app)
    .post('/api/responders')
    .send(responderData)
    .expect(201);

  const fetchResponse = await request(app)
    .get(`/api/responders/${createResponse.body.id}`)
    .expect(200);

  // Critical: Verify arrays come back as arrays, not strings
  expect(Array.isArray(fetchResponse.body.certifications)).toBe(true);
  expect(Array.isArray(fetchResponse.body.specialties)).toBe(true);
  expect(fetchResponse.body.certifications).toEqual(responderData.certifications);
  expect(fetchResponse.body.specialties).toEqual(responderData.specialties);
});
```

**DocumentVersions (relationship focus):**
```typescript
it('should create version linked to document', async () => {
  // Create parent document
  const docResponse = await request(app)
    .post('/api/documents')
    .send(createTestDocument())
    .expect(201);

  // Create version linked to document
  const versionResponse = await request(app)
    .post('/api/documentversions')
    .send({
      document_id: docResponse.body.id,
      version_number: '1.0',
      content: 'Version 1.0 content',
    })
    .expect(201);

  // Verify relationship persisted
  const fetchResponse = await request(app)
    .get(`/api/documentversions/${versionResponse.body.id}`)
    .expect(200);

  expect(fetchResponse.body.document_id).toBe(docResponse.body.id);
});
```

### Expected Coverage

- **8 entities** × **5-8 tests each** = **40-64 API-level E2E tests**
- Fast execution: 5-10 seconds total
- Covers 100% of CRUD operations
- Verifies database persistence
- Catches type coercion bugs (arrays, enums, relationships)

---

## Browser E2E Tests (Tier 2)

### Framework: Playwright

**Why Playwright:**
- Official Vue.js recommendation
- Modern API with auto-wait capabilities
- Multi-browser support (Chromium, Firefox, WebKit)
- Strong TypeScript support
- Excellent debugging tools

### Configuration

```typescript
// tests/e2e/playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './browser',
  timeout: 30000,
  retries: 2,
  workers: 1, // Sequential execution for database state
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev --workspace=emergency-mgmt',
    port: 5173,
    reuseExistingServer: true,
  },
});
```

### Critical Workflow: Incident Lifecycle

**User Journey:** Create → Assign → Update → Escalate

```typescript
// tests/e2e/browser/incident-workflow.e2e.test.ts
import { test, expect } from '@playwright/test';
import { setupTestDatabase, cleanupTestDatabase, clearTable } from '../fixtures/dbHelpers';

test.describe('Incident Lifecycle Workflow', () => {
  test.beforeAll(async () => {
    await setupTestDatabase();
  });

  test.afterAll(async () => {
    await cleanupTestDatabase();
  });

  test.beforeEach(async () => {
    await clearTable('incidents');
    await clearTable('incidentupdates');
  });

  test('complete incident lifecycle', async ({ page }) => {
    // STEP 1: Navigate to incidents page
    await page.goto('/incidents');
    await expect(page.locator('h1')).toContainText('Incidents');

    // STEP 2: Create new incident
    await page.click('button:has-text("Create Incident")');
    await page.fill('input[name="title"]', 'Building Fire - 123 Main St');
    await page.selectOption('select[name="status"]', 'open');
    await page.selectOption('select[name="priority"]', 'critical');
    await page.fill('textarea[name="description"]', 'Active structure fire with possible injuries');
    await page.click('button[type="submit"]');

    // Verify creation and redirect to detail page
    await expect(page).toHaveURL(/\/incidents\/[a-f0-9-]+/);
    await expect(page.locator('h2')).toContainText('Building Fire - 123 Main St');
    await expect(page.locator('.badge-open')).toBeVisible();
    await expect(page.locator('.badge-critical')).toBeVisible();

    // STEP 3: Assign responder
    await page.click('button:has-text("Assign")');
    await page.selectOption('select[name="assigned_to"]', { label: 'Fire Team Alpha' });
    await page.click('button:has-text("Confirm Assignment")');

    // Verify assignment
    await expect(page.locator('.assigned-team')).toContainText('Fire Team Alpha');

    // STEP 4: Update status to in-progress
    await page.click('button:has-text("Update Status")');
    await page.selectOption('select[name="status"]', 'in-progress');
    await page.fill('textarea[name="update_message"]', 'Team on scene, establishing perimeter');
    await page.click('button:has-text("Save Update")');

    // Verify status change and update appears
    await expect(page.locator('.badge-in-progress')).toBeVisible();
    await expect(page.locator('.incident-updates')).toContainText('Team on scene');

    // STEP 5: Escalate to higher priority
    await page.click('button:has-text("Escalate")');
    await page.selectOption('select[name="priority"]', 'critical');
    await page.fill('textarea[name="escalation_reason"]', 'Multiple casualties confirmed');
    await page.click('button:has-text("Confirm Escalation")');

    // Verify escalation reflected in UI
    await expect(page.locator('.badge-critical')).toBeVisible();
    await expect(page.locator('.incident-updates')).toContainText('Multiple casualties');

    // STEP 6: Verify data persistence by reloading page
    await page.reload();
    await expect(page.locator('h2')).toContainText('Building Fire - 123 Main St');
    await expect(page.locator('.badge-in-progress')).toBeVisible();
    await expect(page.locator('.assigned-team')).toContainText('Fire Team Alpha');
    await expect(page.locator('.incident-updates')).toContainText('Team on scene');
  });

  test('validation prevents invalid state transitions', async ({ page }) => {
    // Create incident
    await page.goto('/incidents');
    await page.click('button:has-text("Create Incident")');
    await page.fill('input[name="title"]', 'Test Incident');
    await page.selectOption('select[name="status"]', 'open');
    await page.selectOption('select[name="priority"]', 'low');
    await page.click('button[type="submit"]');

    // Try to mark as resolved without going through in-progress
    await page.click('button:has-text("Update Status")');
    await page.selectOption('select[name="status"]', 'resolved');
    await page.click('button:has-text("Save Update")');

    // Verify error message
    await expect(page.locator('.error-message')).toContainText(
      'Cannot transition from open to resolved'
    );

    // Status should remain unchanged
    await expect(page.locator('.badge-open')).toBeVisible();
  });
});
```

### Critical Workflow: Document Lifecycle

**User Journey:** Draft → Version → Review → Publish

```typescript
// tests/e2e/browser/document-workflow.e2e.test.ts
import { test, expect } from '@playwright/test';
import { setupTestDatabase, cleanupTestDatabase, clearTable } from '../fixtures/dbHelpers';

test.describe('Document Lifecycle Workflow', () => {
  test.beforeAll(async () => {
    await setupTestDatabase();
  });

  test.afterAll(async () => {
    await cleanupTestDatabase();
  });

  test.beforeEach(async () => {
    await clearTable('documents');
    await clearTable('documentversions');
  });

  test('complete document versioning workflow', async ({ page }) => {
    // STEP 1: Create draft document
    await page.goto('/documents');
    await page.click('button:has-text("Create Document")');
    await page.fill('input[name="title"]', 'Emergency Response Plan 2026');
    await page.selectOption('select[name="status"]', 'draft');
    await page.fill('textarea[name="content"]', 'Initial draft content...');
    await page.click('button[type="submit"]');

    // Verify draft created
    await expect(page).toHaveURL(/\/documents\/[a-f0-9-]+/);
    await expect(page.locator('.badge-draft')).toBeVisible();

    // STEP 2: Create version 1.0
    await page.click('button:has-text("Create Version")');
    await page.fill('input[name="version_number"]', '1.0');
    await page.fill('textarea[name="version_notes"]', 'Initial version for review');
    await page.click('button:has-text("Save Version")');

    // Verify version created and appears in version list
    await expect(page.locator('.version-list')).toContainText('v1.0');
    await expect(page.locator('.version-list')).toContainText('Initial version for review');

    // STEP 3: Submit for review
    await page.click('button:has-text("Submit for Review")');
    await page.selectOption('select[name="reviewer"]', { label: 'Operations Manager' });
    await page.click('button:has-text("Confirm Submission")');

    // Verify status changed to under-review
    await expect(page.locator('.badge-under-review')).toBeVisible();
    await expect(page.locator('.reviewer-info')).toContainText('Operations Manager');

    // STEP 4: Approve and publish
    await page.click('button:has-text("Approve")');
    await page.fill('textarea[name="approval_notes"]', 'Approved for publication');
    await page.click('button:has-text("Publish Document")');

    // Verify published status
    await expect(page.locator('.badge-published')).toBeVisible();
    await expect(page.locator('.published-date')).toBeVisible();

    // STEP 5: Create revision (version 1.1)
    await page.click('button:has-text("Create Version")');
    await page.fill('input[name="version_number"]', '1.1');
    await page.fill('textarea[name="content"]', 'Updated content for version 1.1');
    await page.fill('textarea[name="version_notes"]', 'Minor corrections and clarifications');
    await page.click('button:has-text("Save Version")');

    // Verify both versions exist
    await expect(page.locator('.version-list')).toContainText('v1.0');
    await expect(page.locator('.version-list')).toContainText('v1.1');

    // STEP 6: Verify version comparison works
    await page.click('button:has-text("Compare Versions")');
    await page.selectOption('select[name="version_a"]', 'v1.0');
    await page.selectOption('select[name="version_b"]', 'v1.1');
    await page.click('button:has-text("Show Diff")');

    // Verify diff view appears
    await expect(page.locator('.version-diff')).toBeVisible();
  });
});
```

### Expected Coverage

- **2 critical workflows** with 2-3 tests each = **4-6 browser E2E tests**
- Slower execution: 20-30 seconds total
- Full UI interaction verification
- Business-critical flow validation
- User experience verification

---

## Test Data & Fixtures

### Database Helpers

```typescript
// tests/e2e/fixtures/dbHelpers.ts
import { createPool } from '@cohesive/db';
import type { DatabasePool } from '@cohesive/db';
import { readFile } from 'fs/promises';
import { join } from 'path';

let pool: DatabasePool;

export async function setupTestDatabase(): Promise<void> {
  // Create connection pool
  pool = createPool({
    host: 'localhost',
    port: 5432,
    database: 'cohesive_test',
    user: 'test_user',
    password: 'test_password',
  });

  // Run migrations
  const migrationsDir = join(__dirname, '../../../apps/emergency-mgmt/generated/api/migrations');
  const migrationFiles = [
    'create_documents.sql',
    'create_documentversions.sql',
    'create_incidents.sql',
    'create_incidentupdates.sql',
    'create_locations.sql',
    'create_resources.sql',
    'create_responders.sql',
    'create_teams.sql',
  ];

  for (const file of migrationFiles) {
    const sql = await readFile(join(migrationsDir, file), 'utf-8');
    await pool.query(sql);
  }
}

export async function cleanupTestDatabase(): Promise<void> {
  // Drop all tables
  await pool.query('DROP SCHEMA public CASCADE');
  await pool.query('CREATE SCHEMA public');

  // Close pool
  await pool.end();
}

export async function clearTable(tableName: string): Promise<void> {
  await pool.query(`TRUNCATE TABLE ${tableName} CASCADE`);
}

export async function queryDatabase(sql: string, params: any[] = []): Promise<any> {
  return pool.query(sql, params);
}
```

### Test Data Factories

```typescript
// tests/e2e/fixtures/testData.ts
import { randomUUID } from 'crypto';

export function createTestIncident(overrides?: Partial<any>) {
  return {
    title: `Test Incident ${randomUUID().slice(0, 8)}`,
    status: 'open',
    priority: 'medium',
    description: 'Test incident description',
    location: 'Test Location',
    ...overrides,
  };
}

export function createTestDocument(overrides?: Partial<any>) {
  return {
    title: `Test Document ${randomUUID().slice(0, 8)}`,
    status: 'draft',
    content: 'Test document content',
    ...overrides,
  };
}

export function createTestResponder(overrides?: Partial<any>) {
  return {
    name: `Test Responder ${randomUUID().slice(0, 8)}`,
    certifications: ['EMT', 'CPR'],
    specialties: ['Medical', 'Rescue'],
    status: 'available',
    ...overrides,
  };
}

export function createTestLocation(overrides?: Partial<any>) {
  return {
    name: `Test Location ${randomUUID().slice(0, 8)}`,
    address: '123 Test St',
    city: 'Test City',
    latitude: 37.7749,
    longitude: -122.4194,
    ...overrides,
  };
}

export function createTestResource(overrides?: Partial<any>) {
  return {
    name: `Test Resource ${randomUUID().slice(0, 8)}`,
    type: 'vehicle',
    status: 'available',
    quantity: 1,
    ...overrides,
  };
}

export function createTestTeam(overrides?: Partial<any>) {
  return {
    name: `Test Team ${randomUUID().slice(0, 8)}`,
    type: 'response',
    status: 'active',
    ...overrides,
  };
}

export function createTestDocumentVersion(documentId: string, overrides?: Partial<any>) {
  return {
    document_id: documentId,
    version_number: '1.0',
    content: 'Test version content',
    notes: 'Test version notes',
    ...overrides,
  };
}

export function createTestIncidentUpdate(incidentId: string, overrides?: Partial<any>) {
  return {
    incident_id: incidentId,
    message: 'Test update message',
    status: 'in-progress',
    ...overrides,
  };
}
```

### Test Isolation Strategy

**Per-Test Cleanup:**
```typescript
beforeEach(async () => {
  await clearTable('incidents');
  await clearTable('incidentupdates');
  // Clear related tables for clean slate
});
```

**Unique Identifiers:**
```typescript
// Use UUID prefixes to avoid collisions
title: `Test Incident ${randomUUID().slice(0, 8)}`
```

**Transaction Rollback (Alternative):**
```typescript
// For faster test execution, use transactions
let transaction: any;

beforeEach(async () => {
  transaction = await pool.query('BEGIN');
});

afterEach(async () => {
  await pool.query('ROLLBACK');
});
```

---

## Implementation Plan

### Phase 1: Database & Fixtures (1-2 hours)
1. Create `dbHelpers.ts` with setup/cleanup functions
2. Create `testData.ts` with factory functions
3. Test database helpers in isolation

### Phase 2: API-Level E2E Tests (3-4 hours)
1. Start with one entity (Incidents) - create full test suite
2. Replicate pattern for remaining 7 entities
3. Add entity-specific tests (Responders array fields, DocumentVersions relationships)
4. Verify all tests pass

### Phase 3: Playwright Setup (1 hour)
1. Install Playwright: `npm install -D @playwright/test`
2. Configure `playwright.config.ts`
3. Test basic navigation works

### Phase 4: Browser Workflow Tests (2-3 hours)
1. Implement Incident lifecycle workflow
2. Implement Document lifecycle workflow
3. Add validation/error case tests

### Phase 5: CI/CD Integration (1 hour)
1. Add E2E test job to GitHub Actions
2. Run after unit/integration tests
3. Configure test database in CI

**Total Estimated Time:** 8-11 hours

---

## Success Criteria

### Must Have:
- ✅ All 8 entities have API-level E2E tests
- ✅ Array fields verified (catches array bug regression)
- ✅ 2 critical browser workflows implemented
- ✅ Tests pass in CI/CD pipeline
- ✅ Database setup/cleanup automated

### Should Have:
- ✅ Test execution < 60 seconds total
- ✅ Clear test failure messages
- ✅ Screenshots on browser test failures
- ✅ Reusable test data factories

### Nice to Have:
- Transaction rollback for faster test execution
- Parallel test execution where safe
- Visual regression testing with Playwright
- Test coverage reporting

---

## Maintenance Strategy

### When to Add E2E Tests:
- New entity added → Add full API-level test suite
- New critical workflow → Add browser E2E test
- Bug found in production → Add regression E2E test

### When to Update Tests:
- Entity schema changes → Update test data factories
- API contract changes → Update endpoint expectations
- UI redesign → Update browser selectors

### Test Health Monitoring:
- Track execution time trends
- Monitor flaky test rate
- Review failure patterns weekly

---

## Related Issues

**This design addresses:**
- Array field bug (ARRAY_FIELD_BUG.md) - E2E tests will catch type coercion issues
- Contract test gaps (tests/integration/ui-api-contract.test.ts) - E2E tests verify full roundtrip
- Runtime validation needs - E2E tests catch what unit tests miss

**Follow-up work needed:**
- Fix migration generator to create TEXT[] for arrays (tracked in ARRAY_FIELD_BUG.md)
- Add E2E tests for all 400 errors when editing (system field filtering verification)

---

## References

- Playwright Documentation: https://playwright.dev
- Supertest Documentation: https://github.com/ladjs/supertest
- Emergency Management App: `apps/emergency-mgmt/`
- Existing Contract Tests: `tests/integration/ui-api-contract.test.ts`
- Array Field Bug Report: `ARRAY_FIELD_BUG.md`
