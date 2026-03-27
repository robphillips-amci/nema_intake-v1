# Cohesive Platform Documentation

> **Central hub for all platform documentation**

**Last Updated:** 2026-02-09

---

## Quick Start

**For Developers Building Apps:**
1. 📖 **Start Here:** [App Development Guide](./app-development-guide.md) - Complete workflow for creating and running apps
2. 🎨 Learn [App Customization](./app-customization-guide.md) - Extend generated apps
3. 🧪 Understand [Testing](./integration-testing.md) - Test strategies

**For AI Assistants:**
1. Read [CLAUDE.md](../CLAUDE.md) first - Governance rules and behavior requirements
2. Reference [App Development Guide](./app-development-guide.md) when helping users with apps
3. See [Monorepo Guide](./monorepo-guide.md) for workspace structure
4. Check [Parallel Development Guide](./parallel-development-guide.md) for agent workflows

**For Platform Developers:**
1. Start with [Project Overview](#project-overview)
2. Review [Architecture & Design](#architecture--design)
3. Check [implementation plans](./plans/) for detailed task breakdowns

---

## Project Overview

### Core Documents

**[CLAUDE.md](../CLAUDE.md)**
- AI assistant governance and behavior rules
- Core principles and meta-rules
- Validation rules and reserved names
- Draft mode and rejection handling

**[Cohesive Taxonomy](./cohesive-taxonomy.md)**
- Complete platform terminology
- Pattern definitions
- Capability catalog
- Architectural concepts

---

## Architecture & Design

### Architectural Overview

**[Governance Architecture Overview](./ARCHITECTURE.md)** ⭐ **Start Here**
- Complete 10-layer architecture (governance platform → end-user interfaces)
- AI Layer vs Platform Layer separation
- Validation gates (4 checkpoints across the stack)
- Audit trail and provenance tracking
- Key flows (manifest creation, code generation, application usage)
- Governance mechanisms (Intent Fidelity, Draft Mode)
- Architectural principles (Sidecar Pattern, code separation)

### Design Documents

**[OpenAPI Governance Patterns Design](./plans/2026-01-27-openapi-governance-patterns-design.md)**
- Complete automation pipeline architecture (7 steps)
- Governance patterns (CRUD, lifecycle, capabilities)
- Git as source of truth architecture
- Sidecar pattern for generated vs custom code
- Emergency management example (7 entities, 75 endpoints)

### Key Architectural Decisions

**Git as Source of Truth:**
```
manifests/{namespace}/{entity}.json  (source)
    ↓
apps/{app}/generated/
    ├─→ /openapi/*.yaml        (one file per entity)
    ├─→ /routes/*.ts           (one file per entity)
    ├─→ /schemas/*.ts          (one file per entity)
    └─→ /migrations/*.sql      (one file per entity)
```

**Generated vs Custom Code:**
```
/apps/{app}/
├── /generated/    # Platform-generated (auto-regenerated)
├── /custom/       # Human extensions (never touched)
└── /runtime/      # Composition layer
```

---

## Implementation Plans

### Completed Plans

**[OpenAPI Generator Implementation](./plans/2026-01-27-openapi-generator-implementation.md)**
- 20 tasks completed
- OpenAPI 3.1 generator with pattern engine
- 7 example manifests (emergency management)
- GitHub Actions workflow for automation
- 13 tests, all passing

**[Automation Workflows Implementation](./plans/2026-01-27-automation-workflows-implementation.md)**
- 12 tasks (in progress via parallel session)
- Schema generator (Zod validation)
- Migration generator (PostgreSQL DDL)
- 3 GitHub Actions workflows (generate, validate, PR creation)
- Complete automation pipeline

### Plan Structure

All plans follow this structure:
1. **Goal** - One sentence describing deliverable
2. **Architecture** - 2-3 sentences on approach
3. **Tech Stack** - Key technologies/libraries
4. **Tasks** - Bite-sized tasks (2-5 minutes each)
5. **Success Criteria** - Clear completion metrics

---

## API Documentation

### [API Generation README](./api/README.md)

Complete API documentation and generation guide:

**Contents:**
- 53 API endpoints generated from 8 entities
- 12 reusable schemas
- CRUD, lifecycle, and capability patterns
- Field type mapping (21 types)
- Generation process (automatic and manual)
- Architecture (pattern engine, schema composition)
- Example manifests with explanations
- Usage and integration guide

**Key Patterns Documented:**
1. **CRUD Pattern** - 5 endpoints per entity
2. **Lifecycle Pattern** - State transition endpoints
3. **Audit Capability** - Change tracking endpoints
4. **Assignment Capability** - Assignment workflow endpoints
5. **Escalation Capability** - Escalation tracking endpoints
6. **Approval Capability** - Approval workflow endpoints
7. **SLA Capability** - SLA monitoring endpoints

---

## Automation Pipeline

### Current State

**Completed:**
- ✅ OpenAPI Generator + CLI (per-entity YAML files)
- ✅ Route Generator + CLI (per-entity TypeScript files)
- ✅ Schema Generator + CLI (per-entity Zod schemas)
- ✅ Migration Generator + CLI (per-entity SQL files)
- ✅ All CLIs migrated to apps/ structure
- ✅ GitHub workflows updated for new structure
- ✅ Documentation (API README, guides)

**Completed:**
- ✅ Repository Generator + CLI (data access layer)
- ✅ Runtime Composition Generator + CLI (Express app glue)
- ✅ Package Generator + CLI (deployment configuration)
- ✅ Integration tests (26 tests passing)
- ✅ GitHub Actions for build and deployment

**Planned:**
- ⏳ Test generator (integration tests from OpenAPI)
- ⏳ Client SDK generators (TypeScript, Python)
- ⏳ Mock server generator

### Pipeline Flow

```
1. Manifest Change (git commit to manifests/*.json)
   ↓
2. GitHub Actions Trigger (path filter)
   ↓
3. Generate All Artifacts (per-entity files)
   ├─→ OpenAPI Specs (apps/{app}/generated/openapi/*.yaml)
   ├─→ Routes (apps/{app}/generated/routes/*.ts)
   ├─→ Schemas (apps/{app}/generated/schemas/*.ts)
   ├─→ Migrations (apps/{app}/generated/migrations/*.sql)
   ├─→ Repositories (apps/{app}/generated/repositories/*.ts)
   └─→ Runtime (apps/{app}/runtime/*.ts)
   ↓
4. Run Validation
   ├─→ Tests (npm run test:run)
   ├─→ Type Check (npm run build)
   └─→ Lint (npm run lint)
   ↓
5. Commit Generated Code (auto-commit with [skip ci])
   ↓
6. Create PR (manual or automated)
   ↓
7. Human Review & Merge
```

---

## Generator Architecture

### Implemented Generators

**1. OpenAPI Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/generated/openapi/*.yaml` (one file per entity)
- **Patterns:** CRUD (5), Lifecycle (N), Capabilities (M)
- **Tests:** 14 tests passing
- **Usage:** `npm run generate:openapi <app-name>`

**2. Route Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/generated/routes/*.ts` (one file per entity)
- **Patterns:** Express handlers with dedicated routers
- **Tests:** 6 tests passing
- **Usage:** `npm run generate:routes <app-name>`

**3. Schema Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/generated/schemas/*.ts` (one file per entity)
- **Patterns:** Zod validation schemas with type inference
- **Tests:** 4 tests passing
- **Usage:** `npm run generate:schemas <app-name>`

**4. Migration Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/generated/migrations/*.sql` (one file per entity)
- **Patterns:** PostgreSQL DDL with capability-specific columns
- **Tests:** 5 tests passing
- **Usage:** `npm run generate:migrations <app-name>`

**5. Repository Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/generated/repositories/*.ts` (one file per entity)
- **Patterns:** CRUD methods + capability-specific methods
- **Tests:** 2 tests passing
- **Usage:** `npm run generate:repositories <app-name>`

**6. Runtime Composition Generator**
- **Input:** `manifests/**/*.json`
- **Output:** `apps/{app}/runtime/*.ts` (6 files total)
- **Patterns:** Express server, hooks, migrations, database config
- **Tests:** 3 tests passing
- **Usage:** `npm run generate:runtime <app-name>`

---

## Application Runtime

### Deployable Applications

Each app generated from manifests becomes a **standalone, deployable Express application** with:

**Architecture:**
```
apps/{app-name}/
├── generated/              # Platform-generated code
│   ├── routes/            # Express route handlers
│   ├── schemas/           # Zod validation
│   ├── repositories/      # Data access layer
│   ├── migrations/        # Database DDL
│   └── openapi/           # API specs
├── custom/                # Developer extensions
│   ├── hooks/             # Lifecycle hooks
│   ├── validators/        # Business rules
│   ├── policies/          # Authorization
│   └── services/          # Business logic
├── runtime/               # Composition layer
│   ├── server.ts          # Express app (regenerated)
│   ├── hooks.ts           # Hook imports (regenerated)
│   ├── migrate.ts         # Migration runner (regenerated)
│   ├── database.ts        # DB config (developer-owned)
│   ├── index.ts           # Entry point (developer-owned)
│   └── middleware.ts      # Custom middleware (developer-owned)
├── package.json
├── tsconfig.json
└── Dockerfile
```

### Repository Pattern

Generated repositories provide type-safe data access:

```typescript
// apps/{app}/generated/repositories/IncidentRepository.ts
export class IncidentRepository {
  async create(data: CreateIncident): Promise<Incident> { }
  async findAll(filters: FindAllFilters): Promise<PaginatedResult<Incident>> { }
  async findById(id: string): Promise<Incident | null> { }
  async update(id: string, version: number, data: Partial<Incident>): Promise<Incident> { }
  async delete(id: string): Promise<void> { }

  // Capability-specific methods
  async findByState(state: string): Promise<Incident[]> { }
  async transitionState(id: string, from: string, to: string): Promise<Incident> { }
}
```

### Hook System

Lifecycle hooks enable custom business logic:

```typescript
// apps/{app}/custom/hooks/incidents.ts
export async function beforeCreate(data: any): Promise<any> {
  // Validate, enrich, or transform data
  return data;
}

export async function afterCreate(incident: Incident): Promise<void> {
  // Send notifications, trigger workflows
}

export async function beforeUpdate(id: string, data: any): Promise<any> { }
export async function afterUpdate(incident: Incident): Promise<void> { }
export async function beforeDelete(id: string): Promise<void> { }
export async function afterDelete(id: string): Promise<void> { }
```

**Hook Execution:**
```
Request → beforeCreate → validate → repository → afterCreate → Response
```

### Development Workflow

```bash
# Generate all code for an app (use orchestrator instead)
npm run generate:app emergency-mgmt

# Or manually run generators:
npm run generate:repositories emergency-mgmt
npm run generate:runtime emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt

# Install dependencies
npm install

# Run migrations
cd apps/emergency-mgmt && npm run migrate

# Start development server
npm run dev

# Build for production
npm run build

# Deploy with Docker
npm run docker:build
npm run docker:run
```

### Customization Guide

See **[App Customization Guide](./app-customization-guide.md)** for detailed information on:
- Directory structure and file ownership
- Hook system usage and patterns
- Custom middleware implementation
- Business rule validation
- Repository extensions
- Environment configuration
- Common patterns (tenant isolation, audit trails, etc.)

---

## Shared Packages

### @cohesive Packages

The platform provides shared packages via npm workspaces:

**@cohesive/db**
- Database connection pooling with schema support
- Migration runner with transaction support
- Type-safe query interface

**@cohesive/types**
- Shared TypeScript interfaces
- Entity base types (BaseEntity, AuditableEntity, etc.)
- Error classes (ApiError, ValidationError, etc.)
- Pagination types

**@cohesive/validation**
- Common Zod schemas
- Reusable validators (uuid, email, datetime, etc.)
- Base entity schemas

**Usage in Apps:**
```typescript
import { createPool, runMigration } from '@cohesive/db';
import type { PaginatedResult } from '@cohesive/types';
import { uuidSchema } from '@cohesive/validation';
```

---

### Generator Pattern

All generators follow the same architecture:

```typescript
// 1. Generator Class
export class XxxGenerator {
  constructor(manifests: EntityManifest[]) { }
  generate(): OutputType { }
}

// 2. CLI Tool
async function main() {
  const manifests = await loadManifests();
  const generator = new XxxGenerator(manifests);
  const output = generator.generate();
  await writeFile(outputPath, output);
}

// 3. npm Script
{ "generate:xxx": "tsx src/generators/xxx-cli.ts" }

// 4. GitHub Actions
- run: npm run generate:xxx
```

---

## Testing

### Test Coverage

**Current Status:**
- 420+ tests passing total
- Generator tests:
  - 14 OpenAPI tests
  - 7 Route tests
  - 4 Schema tests
  - 5 Migration tests
  - 2 Repository tests
  - 3 Runtime tests
- Shared package tests: 5 (connection + migrations)
- Integration tests: 26 (full app generation flow)
- Platform tests: 367 (validation, capabilities, etc.)

### Test Strategy

**Unit Tests** - Individual methods
```typescript
it('should map string type to z.string()', () => { });
```

**Feature Tests** - Specific patterns
```typescript
it('should generate CRUD endpoints', () => { });
```

**Integration Tests** - Full pipeline
```typescript
it('should generate valid output for all manifests', () => { });
```

---

## Manifests

### Example Manifests

**Emergency Management Domain:**
- `manifests/emergency/Incident.json` - Main workflow entity (14 endpoints)
- `manifests/emergency/Location.json` - Reference data (7 endpoints)
- `manifests/emergency/Responder.json` - User extension (9 endpoints)
- `manifests/emergency/Resource.json` - Asset tracking (12 endpoints)
- `manifests/emergency/IncidentUpdate.json` - Audit trail (4 endpoints)
- `manifests/emergency/Team.json` - Group management (10 endpoints)
- `manifests/emergency/Document.json` - Document management (9 endpoints)
- `manifests/emergency/DocumentVersion.json` - Versioning (10 endpoints)

**Total:** 8 entities, 75 endpoints generated

### Manifest Structure

```json
{
  "entity": "Incident",
  "namespace": "emergency",
  "version": "1.0.0",
  "description": "Emergency incident tracking",
  "fields": [
    { "name": "title", "type": "string", "required": true },
    { "name": "severity", "type": "enum", "values": ["low", "high"] }
  ],
  "capabilities": [
    { "capability": "audit", "binding": "always" },
    { "capability": "assignment", "binding": "always" }
  ],
  "lifecycle": {
    "states": ["new", "assigned", "closed"],
    "initial": "new",
    "transitions": [
      { "from": "new", "to": "assigned", "requires": ["assigned_to"] }
    ]
  }
}
```

---

## Governance

### Core Principles

1. **Git as Source of Truth** - Manifests in git, everything derived
2. **Code Enforces Rules** - Deterministic validation, no LLM judgment
3. **Pattern Consistency** - Same patterns across all entities
4. **Audit Everything** - Full change tracking
5. **Multi-tenancy** - tenant_id in all entities
6. **Versioning** - Optimistic locking with version field
7. **Soft Deletes** - deleted_at instead of hard delete

### Validation Rules

**17 Total Checks:**
1. No destructive patterns (DROP, DELETE ALL)
2. No privilege escalation
3. No sensitive data exposure
4. Required fields present
5. Lifecycle coherence
6. References exist
7. Capabilities allowed
8. Entity names valid (not reserved)
9. Field names valid (not reserved)
10. Field types valid
11. No capability conflicts
12. Audit fields present
13. Tenant isolation
14. Intent fidelity (matches user request)
15. Manifest schema valid
16. Version compatibility
17. Rollback safe

---

## Contributing

### Development Workflow

1. **Design** - Write design document, get feedback
2. **Plan** - Create implementation plan with tasks
3. **Develop** - TDD approach (test → implement → verify → commit)
4. **Integrate** - Test full pipeline
5. **Document** - Update guides and examples

### Before Starting Work

1. Read [CLAUDE.md](../CLAUDE.md) for governance rules
2. Check existing [implementation plans](./plans/) for patterns
3. Review [Architecture](./ARCHITECTURE.md) for design principles
4. Follow TDD approach strictly

### Creating New Generators

1. Follow existing generator patterns (see `src/generators/`)
2. Write tests first (TDD)
3. Implement Generator → CLI → npm script
4. Add to this README

### Creating New Workflows

1. Review existing workflows (`.github/workflows/`)
2. Test locally with manual testing
3. Use path filters to prevent unnecessary runs
4. Implement change detection
5. Document in this README

---

## Troubleshooting

### Common Issues

**Generator fails:**
- Check manifest JSON is valid
- Verify all field types are supported
- Ensure capabilities are recognized

**Workflow doesn't trigger:**
- Check path filters match changed files
- Verify branch is not ignored
- Look for `[skip ci]` in commit message

**Generated code has errors:**
- Validate manifest structure
- Check for reserved names
- Verify capability bindings

**Tests failing:**
- Run locally: `npm run test:run`
- Check for type errors: `npm run build`
- Review test output for specifics

---

## Resources

### Internal Documentation
- [CLAUDE.md](../CLAUDE.md) - AI assistant governance
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Platform architecture
- [Cohesive Taxonomy](./cohesive-taxonomy.md) - Platform terminology
- [Monorepo Guide](./monorepo-guide.md) - npm workspaces structure
- [Parallel Development Guide](./parallel-development-guide.md) - Agent workflows
- [App Development Guide](./app-development-guide.md) - App workflows
- [App Customization Guide](./app-customization-guide.md) - Extending generated apps
- [Integration Testing](./integration-testing.md) - Testing strategies
- [API Documentation](./api/README.md) - Generated API reference
- [Implementation Plans](./plans/) - Detailed task plans
- [Archive](./archive/) - Historical documentation

### External Resources
- [OpenAPI 3.1.0 Spec](https://spec.openapis.org/oas/v3.1.0)
- [Zod Documentation](https://zod.dev/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Vitest Documentation](https://vitest.dev/)

---

## Version History

**1.1.0 (2026-01-27)**
- **Application Runtime:** Complete deployable app generation
- **Generators:** Repository, Runtime Composition, Package generators added
- **Shared Packages:** @cohesive/db, @cohesive/types, @cohesive/validation
- **Testing:** Integration tests for full generation flow (26 tests)
- **CI/CD:** Build and deployment workflows
- **Documentation:** App Customization Guide added
- **Tests:** 420+ tests passing (up from 400+)

**1.0.0 (2026-01-27)**
- Initial documentation structure
- OpenAPI generator complete
- Route generator complete
- Schema and migration generators complete
- Development patterns guide created
- Workflow development guide created

---

## Questions?

If you have questions:
1. Check this README first
2. Review relevant guides above
3. Check implementation plans in `docs/plans/`
4. Ask the team

**Last Updated:** 2026-02-09
