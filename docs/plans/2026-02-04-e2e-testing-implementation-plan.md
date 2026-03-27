# E2E Testing Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement comprehensive two-tier E2E test suite (API-level + browser workflows) to catch data persistence bugs and verify full stack integration.

**Architecture:** Two tiers - Fast API tests (40-64 tests) using supertest for all 8 entities with database verification, plus critical browser workflows (4-6 tests) using Playwright for incident and document lifecycles.

**Tech Stack:** Vitest, Supertest, Playwright, PostgreSQL test database, pg Pool (direct), factory pattern for test data

---

## PREREQUISITES

**Before starting E2E test implementation, the app must have:**

1. **Generated API Code** - Run these generators first:
   ```bash
   npm run generate:routes emergency-mgmt
   npm run generate:schemas emergency-mgmt
   npm run generate:migrations emergency-mgmt
   npm run generate:repositories emergency-mgmt
   ```

2. **Entity Manifests** - Must exist in `manifests/emergency-mgmt/` for generation

3. **Database Setup** - PostgreSQL running locally (test database auto-created)

**If generated code doesn't exist, tests will fail with 500 errors (no API endpoints).**

---

## Phase 1: Test Infrastructure Setup

### Task 1.1: Create Database Helper Module

**Files:**
- Create: `tests/e2e/fixtures/dbHelpers.ts`

**Step 1: Create dbHelpers.ts file structure**

```typescript
// tests/e2e/fixtures/dbHelpers.ts
import { createPool } from '@cohesive/db';
import type { DatabasePool } from '@cohesive/db';
import { readFile } from 'fs/promises';
import { join } from 'path';

let pool: DatabasePool;

export async function setupTestDatabase(): Promise<void> {
  // TODO: implement
}

export async function cleanupTestDatabase(): Promise<void> {
  // TODO: implement
}

export async function clearTable(tableName: string): Promise<void> {
  // TODO: implement
}

export async function queryDatabase(sql: string, params: any[] = []): Promise<any> {
  // TODO: implement
}

export function getPool(): DatabasePool {
  return pool;
}
```

**Step 2: Implement setupTestDatabase function**

```typescript
export async function setupTestDatabase(): Promise<void> {
  // Create connection pool
  pool = createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'cohesive_test',
    user: process.env.DB_USER || 'test_user',
    password: process.env.DB_PASSWORD || 'test_password',
  });

  // Drop existing schema to start fresh
  await pool.query('DROP SCHEMA IF EXISTS public CASCADE');
  await pool.query('CREATE SCHEMA public');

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
```

**Step 3: Implement cleanup and utility functions**

```typescript
export async function cleanupTestDatabase(): Promise<void> {
  if (!pool) return;

  try {
    // Drop all tables
    await pool.query('DROP SCHEMA public CASCADE');
    await pool.query('CREATE SCHEMA public');
  } finally {
    // Close pool
    await pool.end();
  }
}

export async function clearTable(tableName: string): Promise<void> {
  await pool.query(`TRUNCATE TABLE ${tableName} CASCADE`);
}

export async function queryDatabase(sql: string, params: any[] = []): Promise<any> {
  return pool.query(sql, params);
}
```

**Step 4: Commit database helpers**

```bash
git add tests/e2e/fixtures/dbHelpers.ts
git commit -m "feat(e2e): add database helper module for test setup and cleanup"
```

---

### Task 1.2: Create Test Data Factory Module

**Files:**
- Create: `tests/e2e/fixtures/testData.ts`

**Step 1: Create factory functions for core entities**

```typescript
// tests/e2e/fixtures/testData.ts
import { randomUUID } from 'crypto';

export function createTestIncident(overrides?: Partial<any>) {
  return {
    title: `Test Incident ${randomUUID().slice(0, 8)}`,
    status: 'open',
    priority: 'medium',
    description: 'Test incident description for E2E testing',
    location: 'Test Location',
    ...overrides,
  };
}

export function createTestDocument(overrides?: Partial<any>) {
  return {
    title: `Test Document ${randomUUID().slice(0, 8)}`,
    status: 'draft',
    content: 'Test document content for E2E testing',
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
    state: 'CA',
    postal_code: '94102',
    latitude: 37.7749,
    longitude: -122.4194,
    ...overrides,
  };
}
```

**Step 2: Add factory functions for remaining entities**

```typescript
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

**Step 3: Commit test data factories**

```bash
git add tests/e2e/fixtures/testData.ts
git commit -m "feat(e2e): add test data factory functions for all entities"
```

---

### Task 1.3: Create Test Directory Structure

**Files:**
- Create: `tests/e2e/api/.gitkeep`
- Create: `tests/e2e/browser/.gitkeep`

**Step 1: Create directory structure**

```bash
mkdir -p tests/e2e/api
mkdir -p tests/e2e/browser
mkdir -p tests/e2e/fixtures
touch tests/e2e/api/.gitkeep
touch tests/e2e/browser/.gitkeep
```

**Step 2: Commit directory structure**

```bash
git add tests/e2e/
git commit -m "feat(e2e): create test directory structure for API and browser tests"
```

---

## Phase 2: API-Level E2E Tests (Incidents - Template)

### Task 2.1: Create Incidents E2E Test File

**Files:**
- Create: `tests/e2e/api/incidents.e2e.test.ts`

**Step 1: Write test file structure with imports**

```typescript
// tests/e2e/api/incidents.e2e.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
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

  // Tests go here
});
```

**Step 2: Write CREATE + persistence test**

```typescript
  it('should create incident and persist to database', async () => {
    const incidentData = createTestIncident();

    // Create via API
    const createResponse = await request(app)
      .post('/api/incidents')
      .send(incidentData)
      .expect(201);

    const createdId = createResponse.body.id;
    expect(createdId).toBeDefined();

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
```

**Step 3: Write pagination test**

```typescript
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
```

**Step 4: Write UPDATE test**

```typescript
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
```

**Step 5: Write DELETE test**

```typescript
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
```

**Step 6: Write enum validation test**

```typescript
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
```

**Step 7: Write filtering test**

```typescript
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
```

**Step 8: Write required field validation test**

```typescript
  it('should reject creation without required fields', async () => {
    await request(app)
      .post('/api/incidents')
      .send({ description: 'Missing title and status' })
      .expect(400);
  });
```

**Step 9: Run tests to verify they work**

Run: `npm test tests/e2e/api/incidents.e2e.test.ts`
Expected: All 7 tests pass

**Step 10: Commit incidents E2E tests**

```bash
git add tests/e2e/api/incidents.e2e.test.ts
git commit -m "feat(e2e): add complete API-level E2E tests for Incidents entity"
```

---

## Phase 3: Replicate API Tests for Remaining Entities

### Task 3.1: Create Documents E2E Tests

**Files:**
- Create: `tests/e2e/api/documents.e2e.test.ts`

**Step 1: Copy incidents.e2e.test.ts as template**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/documents.e2e.test.ts
```

**Step 2: Replace entity name throughout file**

- Replace `Incidents` → `Documents`
- Replace `incidents` → `documents`
- Replace `createTestIncident` → `createTestDocument`
- Replace `/api/incidents` → `/api/documents`

**Step 3: Adjust field names for Documents entity**

Update test assertions to use Document fields:
- `title`, `status`, `content` (instead of priority, description)

**Step 4: Run tests**

Run: `npm test tests/e2e/api/documents.e2e.test.ts`
Expected: All tests pass

**Step 5: Commit**

```bash
git add tests/e2e/api/documents.e2e.test.ts
git commit -m "feat(e2e): add API-level E2E tests for Documents entity"
```

---

### Task 3.2: Create Responders E2E Tests (Array Field Focus)

**Files:**
- Create: `tests/e2e/api/responders.e2e.test.ts`

**Step 1: Copy template and adapt**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/responders.e2e.test.ts
```

Replace entity references as in Task 3.1.

**Step 2: Add array field type fidelity test**

```typescript
  it('should persist certifications and specialties as arrays', async () => {
    const responderData = createTestResponder({
      certifications: ['EMT', 'Paramedic', 'CPR Instructor'],
      specialties: ['Trauma', 'Cardiac', 'Pediatric'],
    });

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

**Step 3: Run tests**

Run: `npm test tests/e2e/api/responders.e2e.test.ts`
Expected: All tests pass (including array field test)

**Step 4: Commit**

```bash
git add tests/e2e/api/responders.e2e.test.ts
git commit -m "feat(e2e): add API-level E2E tests for Responders with array field validation"
```

---

### Task 3.3: Create DocumentVersions E2E Tests (Relationship Focus)

**Files:**
- Create: `tests/e2e/api/documentversions.e2e.test.ts`

**Step 1: Copy template and adapt**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/documentversions.e2e.test.ts
```

Replace entity references.

**Step 2: Update beforeEach to clear both tables**

```typescript
  beforeEach(async () => {
    await clearTable('documentversions');
    await clearTable('documents');
  });
```

**Step 3: Add relationship test**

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
      .send(createTestDocumentVersion(docResponse.body.id))
      .expect(201);

    // Verify relationship persisted
    const fetchResponse = await request(app)
      .get(`/api/documentversions/${versionResponse.body.id}`)
      .expect(200);

    expect(fetchResponse.body.document_id).toBe(docResponse.body.id);
  });
```

**Step 4: Run tests**

Run: `npm test tests/e2e/api/documentversions.e2e.test.ts`
Expected: All tests pass

**Step 5: Commit**

```bash
git add tests/e2e/api/documentversions.e2e.test.ts
git commit -m "feat(e2e): add API-level E2E tests for DocumentVersions with relationship validation"
```

---

### Task 3.4: Create Remaining Entity Tests

**Files:**
- Create: `tests/e2e/api/incidentupdates.e2e.test.ts`
- Create: `tests/e2e/api/locations.e2e.test.ts`
- Create: `tests/e2e/api/resources.e2e.test.ts`
- Create: `tests/e2e/api/teams.e2e.test.ts`

**Step 1: Create IncidentUpdates tests**

Copy template, replace entity references, add relationship test similar to DocumentVersions.

```bash
cp tests/e2e/api/documentversions.e2e.test.ts tests/e2e/api/incidentupdates.e2e.test.ts
```

Update to use `createTestIncidentUpdate` and `/api/incidentupdates`.

**Step 2: Create Locations tests**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/locations.e2e.test.ts
```

Update to use `createTestLocation` and `/api/locations`.

**Step 3: Create Resources tests**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/resources.e2e.test.ts
```

Update to use `createTestResource` and `/api/resources`.

**Step 4: Create Teams tests**

```bash
cp tests/e2e/api/incidents.e2e.test.ts tests/e2e/api/teams.e2e.test.ts
```

Update to use `createTestTeam` and `/api/teams`.

**Step 5: Run all API E2E tests**

Run: `npm test tests/e2e/api/`
Expected: 40-64 tests pass in 5-10 seconds

**Step 6: Commit remaining entity tests**

```bash
git add tests/e2e/api/
git commit -m "feat(e2e): add API-level E2E tests for all remaining entities"
```

---

## Phase 4: Playwright Setup

### Task 4.1: Install Playwright

**Files:**
- Modify: `package.json`
- Create: `tests/e2e/playwright.config.ts`

**Step 1: Install Playwright**

Run: `npm install -D @playwright/test`
Expected: Playwright installed successfully

**Step 2: Install browsers**

Run: `npx playwright install chromium`
Expected: Chromium browser installed

**Step 3: Create Playwright config**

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
    timeout: 120000,
  },
});
```

**Step 4: Add test script to package.json**

```json
{
  "scripts": {
    "test:e2e:api": "vitest run tests/e2e/api",
    "test:e2e:browser": "playwright test",
    "test:e2e": "npm run test:e2e:api && npm run test:e2e:browser"
  }
}
```

**Step 5: Commit Playwright setup**

```bash
git add package.json package-lock.json tests/e2e/playwright.config.ts
git commit -m "feat(e2e): install and configure Playwright for browser E2E tests"
```

---

## Phase 5: Browser Workflow Tests

### Task 5.1: Create Incident Lifecycle Workflow Test

**Files:**
- Create: `tests/e2e/browser/incident-workflow.e2e.test.ts`

**Step 1: Create test file structure**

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

  // Tests go here
});
```

**Step 2: Write complete lifecycle test - navigation and creation**

```typescript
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
  });
```

**Step 3: Add status update steps**

```typescript
    // STEP 3: Update status to in-progress
    await page.click('button:has-text("Update Status")');
    await page.selectOption('select[name="status"]', 'in-progress');
    await page.fill('textarea[name="update_message"]', 'Team on scene, establishing perimeter');
    await page.click('button:has-text("Save Update")');

    // Verify status change and update appears
    await expect(page.locator('.badge-in-progress')).toBeVisible();
    await expect(page.locator('.incident-updates')).toContainText('Team on scene');
```

**Step 4: Add persistence verification**

```typescript
    // STEP 4: Verify data persistence by reloading page
    await page.reload();
    await expect(page.locator('h2')).toContainText('Building Fire - 123 Main St');
    await expect(page.locator('.badge-in-progress')).toBeVisible();
    await expect(page.locator('.incident-updates')).toContainText('Team on scene');
```

**Step 5: Write validation test**

```typescript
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
```

**Step 6: Run Playwright test**

Run: `npm run test:e2e:browser -- incident-workflow`
Expected: 2 tests pass

**Step 7: Commit incident workflow test**

```bash
git add tests/e2e/browser/incident-workflow.e2e.test.ts
git commit -m "feat(e2e): add Playwright browser test for incident lifecycle workflow"
```

---

### Task 5.2: Create Document Lifecycle Workflow Test

**Files:**
- Create: `tests/e2e/browser/document-workflow.e2e.test.ts`

**Step 1: Create test file structure**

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

  // Tests go here
});
```

**Step 2: Write draft creation test**

```typescript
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
  });
```

**Step 3: Add version creation**

```typescript
    // STEP 2: Create version 1.0
    await page.click('button:has-text("Create Version")');
    await page.fill('input[name="version_number"]', '1.0');
    await page.fill('textarea[name="version_notes"]', 'Initial version for review');
    await page.click('button:has-text("Save Version")');

    // Verify version created and appears in version list
    await expect(page.locator('.version-list')).toContainText('v1.0');
    await expect(page.locator('.version-list')).toContainText('Initial version for review');
```

**Step 4: Add version revision**

```typescript
    // STEP 3: Create revision (version 1.1)
    await page.click('button:has-text("Create Version")');
    await page.fill('input[name="version_number"]', '1.1');
    await page.fill('textarea[name="content"]', 'Updated content for version 1.1');
    await page.fill('textarea[name="version_notes"]', 'Minor corrections and clarifications');
    await page.click('button:has-text("Save Version")');

    // Verify both versions exist
    await expect(page.locator('.version-list')).toContainText('v1.0');
    await expect(page.locator('.version-list')).toContainText('v1.1');
```

**Step 5: Run Playwright test**

Run: `npm run test:e2e:browser -- document-workflow`
Expected: 1 test passes

**Step 6: Commit document workflow test**

```bash
git add tests/e2e/browser/document-workflow.e2e.test.ts
git commit -m "feat(e2e): add Playwright browser test for document versioning workflow"
```

---

## Phase 6: Integration and Verification

### Task 6.1: Run Full E2E Test Suite

**Step 1: Run all API E2E tests**

Run: `npm run test:e2e:api`
Expected: 40-64 tests pass in 5-10 seconds

**Step 2: Run all browser E2E tests**

Run: `npm run test:e2e:browser`
Expected: 3 tests pass in 20-30 seconds

**Step 3: Run complete E2E suite**

Run: `npm run test:e2e`
Expected: All API + browser tests pass

**Step 4: Verify test output is clear**

Check console output for:
- Test names are descriptive
- Failures show helpful messages
- Execution time is acceptable

---

### Task 6.2: Update Documentation

**Files:**
- Modify: `README.md` (if exists at root)
- Create: `tests/e2e/README.md`

**Step 1: Create E2E test README**

```markdown
# E2E Tests

## Overview

Two-tier E2E testing strategy:
- **API Tests** (fast): Full CRUD verification for all 8 entities
- **Browser Tests** (slow): Critical business workflows with Playwright

## Running Tests

**All E2E tests:**
```bash
npm run test:e2e
```

**API tests only:**
```bash
npm run test:e2e:api
```

**Browser tests only:**
```bash
npm run test:e2e:browser
```

**Single entity:**
```bash
npm test tests/e2e/api/incidents.e2e.test.ts
```

## Test Database

Tests use `cohesive_test` database. Configure via environment variables:
- `DB_HOST` (default: localhost)
- `DB_PORT` (default: 5432)
- `DB_NAME` (default: cohesive_test)
- `DB_USER` (default: test_user)
- `DB_PASSWORD` (default: test_password)

## Architecture

See `docs/plans/2026-02-04-e2e-testing-design.md` for full design.
```

**Step 2: Commit documentation**

```bash
git add tests/e2e/README.md
git commit -m "docs(e2e): add README for E2E test suite"
```

---

### Task 6.3: Add CI/CD Integration (Optional)

**Files:**
- Modify: `.github/workflows/test.yml` (if exists)

**Step 1: Add E2E test job to GitHub Actions**

```yaml
e2e-tests:
  runs-on: ubuntu-latest
  services:
    postgres:
      image: postgres:15
      env:
        POSTGRES_DB: cohesive_test
        POSTGRES_USER: test_user
        POSTGRES_PASSWORD: test_password
      options: >-
        --health-cmd pg_isready
        --health-interval 10s
        --health-timeout 5s
        --health-retries 5
      ports:
        - 5432:5432

  steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: '20'
    - run: npm ci
    - run: npm run test:e2e
      env:
        DB_HOST: localhost
        DB_PORT: 5432
        DB_NAME: cohesive_test
        DB_USER: test_user
        DB_PASSWORD: test_password
```

**Step 2: Commit CI/CD changes**

```bash
git add .github/workflows/test.yml
git commit -m "ci: add E2E tests to GitHub Actions workflow"
```

---

## Success Verification

### Checklist

After completing all tasks, verify:

- [ ] All 8 entities have API-level E2E tests (40-64 tests)
- [ ] Array fields tested for Responders (catches array bug regression)
- [ ] Relationship tests for DocumentVersions and IncidentUpdates
- [ ] 2 browser workflows implemented (incident and document lifecycles)
- [ ] Tests pass locally: `npm run test:e2e`
- [ ] Test execution time < 60 seconds total
- [ ] Database setup/cleanup automated
- [ ] Clear test failure messages
- [ ] Screenshots on browser test failures (Playwright config)
- [ ] Documentation complete

### Final Commit

**Step 1: Run full test suite one more time**

Run: `npm run test:e2e`
Expected: All tests pass

**Step 2: Create final summary commit**

```bash
git add -A
git commit -m "feat(e2e): complete two-tier E2E test suite implementation

- Add API-level E2E tests for all 8 entities (40-64 tests)
- Add browser workflow tests for incident and document lifecycles (3 tests)
- Implement database helpers for setup/cleanup
- Create test data factories with unique identifiers
- Configure Playwright for browser automation
- Add test scripts and documentation

Addresses array field bug regression testing and full stack integration verification.

Total execution time: ~30-40 seconds
Coverage: 100% CRUD operations + critical business workflows"
```

---

## Maintenance

### Adding Tests for New Entities

1. Copy `tests/e2e/api/incidents.e2e.test.ts`
2. Replace entity name and import appropriate factory
3. Adjust field names in assertions
4. Run and commit

### Adding Browser Workflows

1. Copy `tests/e2e/browser/incident-workflow.e2e.test.ts`
2. Modify page interactions for new workflow
3. Update selectors and assertions
4. Run and commit

### When Tests Fail

1. Check test database is running
2. Check migrations are up to date
3. Check API server is responding
4. Review Playwright screenshots in `test-results/`
5. Run single test in isolation for debugging
