# Migration Guide: Remove tenant_id and Introduce Platform Schema

**Date:** 2026-02-12
**Status:** Completed
**Breaking Change:** Yes

## Summary

This migration removes the `tenant_id` column from all entity tables and introduces a `platform` schema for shared entities like `users`. This simplifies the architecture by using PostgreSQL schemas for data isolation instead of tenant_id-based multi-tenancy.

## Changes

### Platform Schema

**New Schema:**
- Created `platform` schema for shared entities
- Created `platform.users` table for centralized user management
- Seeded system user (`00000000-0000-0000-0000-000000000001`)
- Seeded dev user (`00000000-0000-0000-0000-000000000010`)

**Search Path:**
- Updated database connection pool to use `{app_schema}, platform, public`
- Apps can now reference `platform.users` without schema prefix
- Foreign key constraints: `created_by UUID REFERENCES platform.users(id)`

### Removed tenant_id

**Core Types:**
- Removed `TenantScopedEntity` interface from `@cohesive/types`
- Removed `tenantScopedEntitySchema` from `@cohesive/validation`
- Removed `tenant_id` from `RESERVED_FIELD_NAMES`

**Generators:**
- Migration generator: No longer generates `tenant_id` column or index
- Schema generator: Removed `tenant_id` from Zod schemas
- Repository generator: Removed `tenant_id` from INSERT statements
- OpenAPI generator: Removed `tenant_id` from BaseEntity schema
- UI generator: Removed `tenant_id` from system fields and User interface

**Test Infrastructure:**
- Removed `tenant_id` from `InMemoryRecord` and `ScheduledAction` interfaces
- Created `schema-test-helper.ts` for schema-per-test parallel testing

## Migration Steps

### For New Deployments

1. **Pull latest code:**
   ```bash
   git pull origin master
   npm install
   ```

2. **Start database:**
   ```bash
   npm run up
   ```

3. **Run platform migration:**
   ```bash
   npx tsx src/infrastructure/storage/migrate.ts
   ```

4. **Regenerate all apps:**
   ```bash
   bash scripts/regenerate-all-apps.sh
   ```

5. **Run app migrations:**
   ```bash
   cd apps/emergency-mgmt
   npm run migrate
   ```

6. **Verify:**
   ```bash
   npm test
   ```

### For Existing Deployments

⚠️ **Warning:** This is a breaking change. Backup your database before proceeding.

1. **Backup database:**
   ```bash
   docker exec emergency-mgmt-db pg_dump -U postgres cohesive > backup_$(date +%Y%m%d).sql
   ```

2. **Pull latest code:**
   ```bash
   git pull origin master
   npm install
   ```

3. **Run platform migration:**
   ```bash
   npx tsx src/infrastructure/storage/migrate.ts
   ```

4. **Migrate existing user data (if needed):**
   ```sql
   -- If you have existing user data in app schemas, migrate to platform.users
   INSERT INTO platform.users (id, email, name, auth_provider, roles)
   SELECT DISTINCT
     created_by as id,
     created_by || '@example.com' as email,
     'User ' || created_by as name,
     'legacy' as auth_provider,
     ARRAY['user']::TEXT[] as roles
   FROM emergency_mgmt.incidents
   WHERE created_by IS NOT NULL
   ON CONFLICT (id) DO NOTHING;
   ```

5. **Regenerate all apps:**
   ```bash
   bash scripts/regenerate-all-apps.sh
   ```

6. **Drop old tables and run new migrations:**
   ```bash
   cd apps/emergency-mgmt
   # This will drop old tables and recreate with new schema
   npm run migrate
   ```

7. **Verify:**
   ```bash
   npm test
   ```

## Verification

### Check Platform Schema

```sql
-- Verify platform schema exists
SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'platform';

-- Verify users table exists
SELECT * FROM platform.users WHERE email = 'system@cohesive.platform';

-- Check search path includes platform
SHOW search_path;
```

### Check Generated Migrations

```bash
# Verify no tenant_id in generated files
grep -r "tenant_id" apps/emergency-mgmt/generated/ || echo "✅ Clean!"

# Verify foreign keys to platform.users
grep "REFERENCES platform.users" apps/emergency-mgmt/generated/api/migrations/*.sql
```

### Run Tests

```bash
npm test  # Should show 642+ passing tests
```

## Rollback Plan

⚠️ **Only use if migration fails during deployment**

### If platform migration fails:

```sql
DROP SCHEMA IF EXISTS platform CASCADE;
```

### If app regeneration fails:

```bash
git checkout HEAD~1  # Revert to previous commit
npm run generate:app emergency-mgmt
```

### If tests fail:

```bash
git revert <commit-hash>  # Revert breaking change
npm install
npm test
```

## Architecture Benefits

### Before (tenant_id-based):

```sql
-- Every table had tenant_id
CREATE TABLE incidents (
  id UUID,
  tenant_id UUID,  -- ❌ Generated but never used
  ...
);

-- Filtering required middleware (not implemented)
-- SELECT * FROM incidents WHERE tenant_id = ?
```

### After (schema-based):

```sql
-- Platform schema for shared entities
CREATE SCHEMA platform;
CREATE TABLE platform.users (...);

-- App schemas for app-specific entities
CREATE SCHEMA emergency_mgmt;
CREATE TABLE emergency_mgmt.incidents (
  id UUID,
  created_by UUID REFERENCES platform.users(id),  -- ✅ Enforced by FK
  ...
);

-- Search path: emergency_mgmt, platform, public
-- SELECT * FROM incidents  -- Auto-resolves to emergency_mgmt.incidents
-- SELECT * FROM users      -- Auto-resolves to platform.users
```

## Future Enhancements

If multi-tenancy is needed in the future:

1. **Schema-per-tenant:** Create schemas dynamically (e.g., `tenant_acme`, `tenant_contoso`)
2. **Connection pooling:** Route requests to tenant-specific schemas
3. **Migration automation:** Apply migrations across all tenant schemas

## Questions?

See [ARCHITECTURE.md](../ARCHITECTURE.md) for detailed architecture documentation.

Report issues: https://github.com/anthropics/claude-code/issues
