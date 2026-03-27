# Test Generation Simplification Design

**Date:** 2026-02-06
**Status:** Approved
**Phase:** Refactoring

## Overview

Simplify test generation by removing unnecessary foreign key handling complexity and restoring the original working `cleanDatabase()` approach from PR #8.

## Problem Statement

During the migration from `apps/{app}/tests/` to `apps/{app}/generated/tests-shared/`, we accidentally introduced 150+ lines of unnecessary complexity:

1. **Lost the working cleanup approach** - Dropped `session_replication_role` FK disabling
2. **Added unnecessary FK handling** - Parent record creation, entity filtering, import logic
3. **Over-engineered the solution** - Complex helpers that weren't in original working tests

**Result:** Tests that were simple and working became complex and fragile.

## Root Cause Analysis

### Original Working Tests (PR #8)

**Database cleanup:**
```typescript
// Disable foreign key checks
await testPool.query('SET session_replication_role = replica;');

// Truncate all tables
for (const row of result.rows) {
  await testPool.query(`TRUNCATE TABLE "${row.tablename}" CASCADE`);
}

// Re-enable foreign key checks
await testPool.query('SET session_replication_role = DEFAULT;');
```

**Test structure:**
- Simple factories with dummy UUID references
- No parent record creation
- No foreign key constraint handling
- Just worked™

### What We Broke

**New cleanup approach:**
```typescript
// Just TRUNCATE CASCADE - NO FK disabling!
await client.query(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
```

**Over-corrections:**
- Added 150+ lines of FK detection and parent record creation
- Entity existence filtering
- Complex import logic
- createParentRecords() helpers
- All unnecessary!

## Solution: Return to Simplicity

### Part 1: Restore Original cleanDatabase()

**Replace complex version with original:**

```typescript
export async function cleanDatabase(): Promise<void> {
  if (!testPool) {
    const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
    const user = process.env.TEST_DATABASE_USER || 'postgres';
    const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
    const host = process.env.TEST_DATABASE_HOST || 'localhost';
    const port = process.env.TEST_DATABASE_PORT || '5432';
    const connectionString = `postgresql://${user}:${password}@${host}:${port}/${dbName}`;

    testPool = createPool({
      connectionString,
      schema: 'public',
      max: 10
    });
  }

  // Get all table names
  const result = await testPool.query(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename DESC
  `);

  // Disable foreign key checks
  await testPool.query('SET session_replication_role = replica;');

  // Truncate all tables
  for (const row of result.rows) {
    await testPool.query(`TRUNCATE TABLE "${row.tablename}" CASCADE`);
  }

  // Re-enable foreign key checks
  await testPool.query('SET session_replication_role = DEFAULT;');
}
```

**Why this works:**
- `session_replication_role = replica` disables ALL constraint checks
- TRUNCATE CASCADE handles table dependencies automatically
- No deadlocks (each TRUNCATE is independent)
- Fast and simple

### Part 2: Remove Foreign Key Handling Logic

**Delete from test-generator.ts:**

```typescript
// ❌ DELETE: Foreign key detection (~30 lines)
const foreignKeys = fields.filter(f => f.name.endsWith('_ref'));
const existingEntityNames = this.manifests.map(m => m.entity.toLowerCase());
const parentEntities = foreignKeys.map(/*...*/).filter(/*...*/);

// ❌ DELETE: Parent imports generation (~15 lines)
const parentImports = parentEntities.map(/*...*/).join('\n');

// ❌ DELETE: Parent repository setup (~20 lines)
const parentRepoDeclarations = /*...*/;
const parentRepoInits = /*...*/;

// ❌ DELETE: createParentRecords() helper (~40 lines)
const helperFunction = hasParents ? `
  async function createParentRecords() { /* ... */ }
  async function createTestData(parents?: any) { /* ... */ }
` : '';

// ❌ DELETE: Conditional data creation (~10 lines)
const createDataCall = hasParents ? 'await createTestData()' : `create${EntityName}Data()`;
```

**Replace with simple approach:**

```typescript
private generateRepositoryTestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
  const capabilities = manifest.capabilities || [];
  const hasAudit = capabilities.some(c => c.capability === 'audit');
  const fields = manifest.fields || [];

  // Find a safe field for update tests
  const updateField = fields.find(f =>
    (f.type === 'string' || f.type === 'text') &&
    !f.name.endsWith('_ref') &&
    !f.name.endsWith('_id') &&
    f.name !== 'id'
  ) || fields[0] || { name: 'name' };

  return `import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { ${EntityName}Repository } from '../../repositories/${EntityName}Repository';
import { cleanDatabase, getTestPool } from '../../../tests-shared/helpers/database';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory';

describe('${EntityName}Repository', () => {
  let repository: ${EntityName}Repository;
  let pool: any;

  beforeAll(() => {
    pool = getTestPool();
    repository = new ${EntityName}Repository(pool);
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('create', () => {
    it('should create ${entityName} in database', async () => {
      const data = create${EntityName}Data();
      const result = await repository.create(data);

      expect(result).toMatchObject({
        id: expect.any(String),
        ...data
      });
${hasAudit ? `      expect(result.created_at).toBeInstanceOf(Date);
      expect(result.updated_at).toBeInstanceOf(Date);` : ''}
    });
  });

  // ... rest of tests using simple create${EntityName}Data() calls
`;
}
```

### Part 3: Keep Factory Generation As-Is

**No changes needed.** Current factory generation is correct:

```typescript
// Reference fields get dummy UUIDs - this is fine!
if (field.name.endsWith('_ref')) {
  defaultValue = `'00000000-0000-0000-0000-000000000000'`;
}
```

**Why dummy UUIDs work:**
- FK constraints are disabled during `cleanDatabase()`
- Tests that need real relationships override in the test: `createTeamData({ leader_ref: actualLeader.id })`
- Simple and matches original PR #8 approach

## Impact Analysis

### Complexity Removed

| Component | Lines Removed | Description |
|-----------|---------------|-------------|
| cleanDatabase() | -40 | Replaced complex DELETE logic with simple TRUNCATE |
| FK detection | -30 | Removed entity filtering and parent detection |
| Parent setup | -35 | Removed parent repository declarations and inits |
| Helper functions | -40 | Removed createParentRecords/createTestData |
| **Total** | **-145 lines** | **~25% reduction in test-generator.ts** |

### Files Modified

```
src/generators/test-generator.ts
├── cleanDatabase() - restore original (~20 line change)
└── generateRepositoryTestContent() - remove FK logic (~125 line reduction)

apps/emergency-mgmt/generated/tests-shared/helpers/database.ts
└── Regenerated with correct cleanDatabase()

apps/emergency-mgmt/generated/api/tests/integration/*.test.ts
└── Regenerated without FK handling (48 test files simplified)
```

### Expected Results

- ✅ **Simpler codebase** - 145 fewer lines to maintain
- ✅ **No deadlocks** - Proper FK disabling during cleanup
- ✅ **No import errors** - No references to non-existent factories
- ✅ **Faster tests** - Simpler cleanup, no parent record overhead
- ✅ **Easier to understand** - Matches original working approach
- ✅ **Same test coverage** - 95%+ pass rate maintained

## Implementation Steps

1. **Update test-generator.ts**
   - Restore simple `cleanDatabase()` (lines ~1240-1280)
   - Remove FK handling from `generateRepositoryTestContent()` (lines ~527-575)

2. **Regenerate tests**
   ```bash
   npm run generate:tests emergency-mgmt
   ```

3. **Verify tests pass**
   ```bash
   cd apps/emergency-mgmt
   npm test
   ```

4. **Commit changes**
   ```bash
   git add -A
   git commit -m "refactor(tests): simplify generation by restoring PR #8 approach

   - Restore original cleanDatabase() with session_replication_role
   - Remove unnecessary foreign key handling logic (145 lines)
   - Tests work with simple dummy UUID references
   - No parent record creation needed

   Result: Simpler, faster, more maintainable test generation"
   ```

## Success Criteria

- [ ] Test-generator.ts reduced by ~145 lines
- [ ] All integration tests pass (no deadlocks)
- [ ] No import errors for missing factories
- [ ] Test execution time improved (simpler cleanup)
- [ ] Generated tests match original PR #8 simplicity

## Future Considerations

**If we ever need actual FK constraints:**
1. Add FOREIGN KEY clauses to migration DDL
2. Tests will still work (FK checks disabled during cleanup)
3. Only add parent record creation if tests actually fail

**Current state:** No FK constraints in DDL, so dummy UUIDs work perfectly.

## References

- Original working tests: PR #8 (commit 86c8513)
- Co-located test design: `docs/plans/2026-02-06-colocated-test-architecture-design.md`
- Current complex implementation: commits e31dc18, 26668ae
