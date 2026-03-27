# OpenAPI 3.1 Specification

This directory contains the auto-generated OpenAPI 3.1.0 specification for the Cohesive Platform API.

## Overview

The `openapi.yaml` file is **automatically generated** from entity manifests stored in `manifests/`. The generator demonstrates all governance patterns enforced by the platform.

**Generated Output:**
- 53 API endpoints
- 12 reusable schemas
- Complete CRUD operations
- Lifecycle state transitions
- 5 capability patterns

## Generation Process

### Git as Source of Truth

Manifests are stored in git at `manifests/{namespace}/{entity}.json`. The OpenAPI spec is derived from these manifests, demonstrating the governance-driven architecture.

```
manifests/emergency/
├── Incident.json           ← Manifest (source of truth)
├── Location.json
├── Responder.json
└── ...

docs/api/
└── openapi.yaml            ← Generated spec (derived state)
```

### Automatic Generation

The spec is regenerated automatically:
1. **On manifest changes** - GitHub Actions detects changes to `manifests/**/*.json`
2. **Manual trigger** - Run `npm run generate:openapi` locally
3. **CI/CD** - Workflow commits updated spec back to the branch

### Manual Generation

```bash
# Generate from default manifests/ directory
npm run generate:openapi

# Generate from custom directory
tsx src/generators/cli.ts path/to/manifests path/to/output.yaml
```

## Architecture

### Core Patterns

The generator demonstrates 5 governance patterns:

#### 1. CRUD Pattern (5 endpoints per entity)
Every entity gets complete CRUD operations:
- `GET /{entities}` - List with pagination
- `POST /{entities}` - Create
- `GET /{entities}/{id}` - Read
- `PATCH /{entities}/{id}` - Update
- `DELETE /{entities}/{id}` - Delete

**Features:**
- Paginated list endpoints with `page`, `limit`, `sort` parameters
- Proper HTTP status codes (200, 201, 204, 400, 404)
- Reusable response components (BadRequest, NotFound)

#### 2. Lifecycle Pattern (state transitions)
Entities with lifecycle definitions get transition endpoints:
- `POST /{entities}/{id}/transitions/{action}` - Execute state transition

**Example:** Incident lifecycle
```
new → assigned → in_progress → resolved → closed
```

Generates:
- `POST /incidents/{id}/transitions/assign`
- `POST /incidents/{id}/transitions/start`
- `POST /incidents/{id}/transitions/resolve`
- `POST /incidents/{id}/transitions/close`

**Features:**
- Semantic transition names (assigned → assign, closed → close)
- Required fields validation in request body
- Conflict (409) responses for invalid transitions
- Detailed error messages with allowed transitions

#### 3. Audit Capability
Entities with `audit` capability get full change tracking:
- `GET /{entities}/{id}/audit` - Audit trail

**Returns:** Array of AuditLogEntry with:
- Action type (create, update, delete, state_change)
- Changed by (user ID)
- Timestamp
- Previous and new values
- Change delta

#### 4. Assignment Capability
Entities with `assignment` capability get assignment workflow:
- `POST /{entities}/{id}/assign` - Assign entity
- `GET /{entities}/{id}/assignment-history` - Assignment timeline

**Features:**
- Assigned to (user ID)
- Assignment timestamp
- Assigned by (user ID)
- Optional notes

#### 5. Escalation Capability
Entities with `escalation` capability get escalation tracking:
- `GET /{entities}/{id}/escalations` - Escalation status
- `POST /{entities}/{id}/escalate` - Manual escalation

**Returns:**
- Escalation status (none, scheduled, escalated)
- Scheduled/due timestamps
- Escalated to (user/team ID)
- Escalation reason

**Conditional binding:** May be available only when certain conditions are met (e.g., severity == critical).

#### 6. Approval Capability
Entities with `approval` capability get approval workflow:
- `GET /{entities}/{id}/approvals` - Approval history
- `POST /{entities}/{id}/approvals` - Request approval

**Features:**
- Approved by (user ID)
- Approval/rejection timestamp
- Rejection reason
- Optional approver specification

#### 7. SLA Capability
Entities with `sla` capability get SLA tracking:
- `GET /{entities}/{id}/sla-status` - SLA metrics

**Returns:**
- SLA target deadline
- Breach status (boolean)
- Breach timestamp (if violated)
- Time remaining (milliseconds)

### Schema Composition

The generator uses OpenAPI `allOf` for schema inheritance:

```yaml
BaseEntity:
  - id, created_at, updated_at, deleted_at
  - tenant_id, version

AuditableEntity:
  allOf:
    - $ref: BaseEntity
    - created_by, updated_by

AssignableEntity:
  - assigned_to, assigned_at, assigned_by
```

**Entity schemas** conditionally extend:
- `AuditableEntity` if audit capability present
- `BaseEntity` otherwise

### Field Type Mapping

Manifest field types map to OpenAPI types:

| Manifest Type | OpenAPI Type | Format |
|---------------|--------------|--------|
| string | string | - |
| text | string | - |
| number | number | - |
| integer | integer | - |
| currency | number | currency |
| boolean | boolean | - |
| date | string | date |
| datetime | string | date-time |
| timestamp | string | date-time |
| reference | string | uuid |
| user_reference | string | uuid |
| enum | string | enum: [values] |
| choice_list | string | - |
| array | array | - |
| object | object | - |
| json | object | - |

## Example Manifests

The spec is generated from 8 emergency management entities:

### Incident.json
Main workflow entity demonstrating all patterns:
- **Fields:** title, description, severity, location
- **Capabilities:** audit, assignment, escalation (conditional), sla
- **Lifecycle:** new → assigned → in_progress → resolved → closed
- **Endpoints:** 14 total (5 CRUD + 4 transitions + 5 capabilities)

### Location.json
Reference data with simple lifecycle:
- **Capabilities:** audit
- **Lifecycle:** active ↔ inactive
- **Endpoints:** 7 total

### Responder.json
Extended user entity:
- **Type:** user_reference
- **Capabilities:** audit
- **Endpoints:** 6 total

### Resource.json
Assignment tracking with complex lifecycle:
- **Capabilities:** assignment
- **Lifecycle:** available → reserved → assigned → in_use → maintenance → decommissioned
- **Endpoints:** 12 total

### IncidentUpdate.json
Append-only pattern (no lifecycle):
- **Capabilities:** audit
- **No lifecycle** (immutable records)
- **Endpoints:** 6 total

### Team.json
Team management:
- **Capabilities:** audit
- **Endpoints:** 6 total

### Document.json + DocumentVersion.json
Two-entity versioning pattern:
- **Document:** approval capability
- **DocumentVersion:** version tracking
- **Combined endpoints:** 13 total

## Usage

### Viewing the Spec

```bash
# View in terminal
cat docs/api/openapi.yaml

# View in browser (Swagger UI)
# Upload openapi.yaml to https://editor.swagger.io
```

### Integration

The OpenAPI spec can be used to:
1. **Generate client SDKs** (TypeScript, Python, Go, etc.)
2. **Generate API tests** (Postman, Insomnia)
3. **Generate documentation** (Swagger UI, Redoc)
4. **Validate requests/responses** in API gateway
5. **Generate mock servers** for frontend development

### Validation

```bash
# Validate OpenAPI spec (requires openapi-cli)
npx @redocly/cli lint docs/api/openapi.yaml
```

## Generator Implementation

### Code Structure

```
src/generators/
├── openapi-generator.ts    ← Core generator class
├── cli.ts                  ← CLI tool
└── (future)
    ├── route-generator.ts  ← Express handlers
    └── migration-generator.ts

tests/generators/
└── openapi-generator.test.ts  ← 13 tests (TDD)
```

### Key Classes

**OpenAPIGenerator**
```typescript
class OpenAPIGenerator {
  constructor(manifests: EntityManifest[])

  generate(): OpenAPISpec

  private generateBaseSchemas()
  private generateEntitySchema(manifest)
  private generateCRUDPaths(manifest)
  private generateLifecyclePaths(manifest)
  private generateCapabilityPaths(manifest)
  private generateCommonComponents()
}
```

### Test Coverage

13 passing tests cover:
- ✅ Generator initialization
- ✅ Base schema generation
- ✅ Field type mapping (all 21 types)
- ✅ CRUD pattern (5 endpoints)
- ✅ Lifecycle transitions
- ✅ Audit capability
- ✅ Assignment capability
- ✅ Escalation capability
- ✅ Approval capability
- ✅ SLA capability

## Future Enhancements

Potential generator additions:

1. **Route Generation** - Express/Fastify handlers
2. **Database Migrations** - SQL DDL from manifests
3. **Client SDKs** - TypeScript/Python clients
4. **GraphQL Schema** - GraphQL alternative
5. **Test Generation** - API tests from spec
6. **Mock Server** - Development endpoints
7. **Validation Middleware** - Request/response validation

## Governance Principles

The generator embodies platform governance:

1. **Git as Source of Truth** - Manifests in git, spec derived
2. **Code Enforces Rules** - Deterministic generation
3. **Pattern Consistency** - Same patterns across all entities
4. **Audit Everything** - Full change tracking
5. **Multi-tenancy** - tenant_id in all entities
6. **Versioning** - Optimistic locking with version field
7. **Soft Deletes** - deleted_at instead of hard delete

## Contributing

When adding new patterns or capabilities:

1. **Write tests first** (TDD)
2. **Update generator** to handle new pattern
3. **Regenerate spec** with `npm run generate:openapi`
4. **Update this README** with pattern documentation
5. **Create example manifest** demonstrating pattern

## Resources

- [OpenAPI 3.1.0 Spec](https://spec.openapis.org/oas/v3.1.0)
- [Swagger Editor](https://editor.swagger.io)
- [Redoc Documentation](https://redocly.com/redoc)
- [Cohesive Platform Taxonomy](../cohesive-taxonomy.md)

---

**Generated:** This spec is auto-generated from manifests. Do not edit manually.

**Last Generated:** 2026-01-27

**Generator Version:** 1.0.0
