# Cohesive Platform: Governance Architecture Overview

> **Last Updated:** 2026-02-09
> **Document Type:** Architectural Overview & Features
> **Audience:** Technical and business stakeholders

---

## Purpose

This document explains the governance architecture of the Cohesive platform - an AI-native enterprise application platform with structural governance. The architecture enables AI assistance while enforcing security through code, following a core principle:

> **"AI generates proposals. Code validates. Humans approve. Code executes."**

## Target Audience

This document is designed for:
- Technical stakeholders (developers, architects) who need to understand the implementation
- Business stakeholders (CISOs, CTOs) who need to understand governance controls
- AI/ML practitioners who need to understand LLM safety mechanisms

## What Makes Cohesive Different

Traditional low-code platforms trust AI output directly or require extensive manual review. Cohesive separates concerns into distinct layers:
- **AI components** generate proposals but cannot execute
- **Code components** enforce deterministic rules
- **Human checkpoints** provide final approval
- **Audit systems** track every decision for accountability

This separation ensures that no LLM output reaches production without passing validation and human review, making AI assistance safe for enterprise use.

---

## Foundational Architectural Principles

### AI Layer vs Platform Layer Separation

Cohesive's architecture fundamentally separates AI components from deterministic code:

**AI Layer (Generates Proposals)**
- **Planner**: Converts natural language into structured AIR (AI Intermediate Representation)
- **Implementer**: Transforms AIR into deployable Manifests
- **Key constraint**: These components cannot validate their own output or execute changes

**Platform Layer (Enforces Rules)**
- **Validator**: Runs 18 deterministic checks on all AI output
- **Executor**: Deploys approved manifests with deterministic code
- **Key constraint**: These components cannot be influenced by LLM output

This separation is architectural, not organizational. The same code review that approves a new validator also approves new AI prompts. The difference is operational: validators execute at runtime with zero tolerance for ambiguity, while AI components generate proposals that must pass validation.

### The Sidecar Pattern

Cohesive maintains strict code separation:

**Governance Code (`/src`)**
- Validators, generators, capability system
- Platform-level infrastructure
- Never modified by generated output

**Application Code (`/apps/{app-name}/generated`)**
- Auto-generated APIs, UIs, schemas, migrations
- One file per entity (not monolithic)
- Safe to regenerate at any time

This pattern prevents generated code from polluting governance systems, ensuring that regeneration is always safe and governance rules remain intact.

---

## The Layer Stack

The Cohesive platform consists of 10 distinct layers, from lowest-level governance to highest-level user interfaces. Each layer builds on the ones below it, with strict boundaries and explicit data flows.

### Layer 1: Governance Platform

**Purpose**: The foundational code that enforces all rules and generates applications

**Components**:
- Validators (18 deterministic checks)
- Generators (code generation engines)
- Capability system (bindable behaviors)
- Multi-agent pipeline orchestration

**Location**: `/src` directory with functional areas:
- `src/core/` - Governance engine (validators, pipeline, capabilities, orchestration)
- `src/generation/` - Code generation system (generators, templates)
- `src/infrastructure/` - Platform infrastructure (db, cache, storage, migrations)

**Key principle**: This layer IS the governance. It never executes untrusted input directly.

### Layer 2: Pattern Library

**Purpose**: Pre-approved building blocks that constrain what can be built

**Components**:
- Field patterns (choice lists, references, currency, dates)
- Capability definitions (audit, assignment, lifecycle, escalation, approval, SLA)
- UI patterns (future)
- Behavior patterns (future)

**Key principle**: The Pattern Library is "The Bible" - AI can freely use anything here, but adding new patterns requires human approval. This creates a curated set of vetted components that accelerate development while maintaining control.

### Layer 3: Manifest System

**Purpose**: Declarative configuration files defining entities and their behaviors

**Components**:
- Entity definitions (name, fields, capabilities)
- Field configurations (type, constraints, validations)
- Capability bindings (which capabilities attach to which entities)

**Location**: `manifests/{namespace}/{entity}.json`

**Storage**: Git is the source of truth. Database is derived state.

### Layer 4: Cohesive Admin Interface (MCP)

**Purpose**: Allows Cohesive platform administrators to use AI for manifest generation

**Pipeline Flow**:
1. **Planner (AI)**: Converts natural language → AIR (AI Intermediate Representation)
2. **Validator (Code)**: Checks AIR against Pattern Library and governance rules
3. **Human Gate**: Admin reviews and approves the proposal
4. **Implementer (AI)**: Transforms approved AIR → Manifest
5. **Validator (Code)**: Checks final Manifest structure
6. **Executor (Code)**: Commits Manifest to git

**Key governance mechanisms**:
- **Draft Mode**: Iterative refinement before pipeline submission. AI shows "what_i_heard" (explicit user specs) vs "what_i_plan" (full proposal including inferred values). User confirms before submission.
- **Intent Fidelity**: System prevents AI from substituting user-specified values. If user says "create entity called User" and validator rejects it, the system STOPS and asks the user—never silently retries with "AppUser".

**User role**: Cohesive platform administrators only (not application admins or end users)

### Layer 5: Generated Application Code

**Purpose**: Fully functional application code bootstrapped from manifests

**Components**:
- OpenAPI specifications (one per entity)
- Express route handlers (one per entity)
- Zod validation schemas (one per entity)
- PostgreSQL migrations (one DDL per entity)
- Database repositories (one per entity)
- Vue 3 UI components (List, Form, Detail views per entity)
- Data composables (use{Entity}s hooks with CRUD methods)

**Location**: `apps/{app-name}/generated/`

**Generation**: Automated by generators reading manifests + Pattern Library. Safe to regenerate at any time.

### Layer 6: Custom Application Layer

**Purpose**: App-specific extensions and overrides

**Components**:
- Custom hooks (before-create, after-assign, etc.)
- Business validators (domain-specific rules)
- Policy overrides (RBAC customizations)
- UI customizations (CSS overrides, component extensions)

**Location**: `apps/{app-name}/custom/`

**Key principle**: Custom layer extends generated code without modifying it. Runtime composes both layers.

### Layer 7: Application Admin Web UI

**Purpose**: Web interface for application administrators to manage entity data

**Capabilities**:
- Full CRUD operations on all entities
- Bulk operations and data imports
- Admin-level permissions (no scoping restrictions)

**Technology**: Vue 3 with PrimeVue components, generated from manifests

**User role**: Application administrators (e.g., emergency management system admins)

### Layer 8: Application Admin MCP

**Purpose**: MCP server/chat interface for AI-assisted entity management

**Capabilities**:
- Natural language CRUD operations ("Create a new incident for Main Street fire")
- Bulk data operations via conversation
- Same permissions as Admin Web UI

**Key difference from Layer 4**: This MCP operates on entity data (records), not manifests (structure). Layer 4 changes the application schema; Layer 8 changes the application data.

**User role**: Application administrators who prefer conversational interfaces

### Layer 9: Application End-User Web UI

**Purpose**: Web interface for end users with read-only, scoped access

**Capabilities**:
- View entities within assigned scope
- Filter and search
- Export data
- No write operations

**Scoping examples**:
- Responders see only incidents in their jurisdiction
- Analysts see only data relevant to their department

**User role**: Application end users (e.g., emergency responders, field personnel)

### Layer 10: Application End-User MCP

**Purpose**: MCP server/chat interface for AI-assisted data access

**Capabilities**:
- Natural language queries ("Show me all critical incidents in my zone")
- Data analysis and summarization
- Read-only, scoped to user's permissions

**User role**: End users who prefer conversational interfaces for data exploration

---

## Cross-Cutting Concerns

### Validation Gates

Validation is not confined to a single layer—it operates as a cross-cutting concern with four distinct checkpoints across the stack:

**Checkpoint 1: AIR Validation (Layer 4 - Before Manifest Creation)**
- Validates AI-generated proposals against Pattern Library
- Checks intent fidelity (explicit specs preserved)
- Enforces capability conflict rules
- Rejects reserved names and invalid field types

**Checkpoint 2: Manifest Validation (Layer 4 - Before Execution)**
- Validates final manifest structure and completeness
- Ensures lifecycle coherence (valid state machines)
- Verifies all references exist
- Checks rollback safety

**Checkpoint 3: Generated Code Validation (Layer 5 - After Generation)**
- Validates that generated code follows patterns
- Ensures code separation (governance vs application)
- Checks type safety and imports
- Verifies one file per entity (not monolithic)

**Checkpoint 4: Runtime Validation (Layers 7-10 - API Requests)**
- Validates incoming request data against Zod schemas
- Enforces tenant isolation
- Checks user permissions and scopes
- Prevents privilege escalation

**Key principle**: Each checkpoint is deterministic code, not AI judgment. Pass/fail is binary, not subjective.

### Audit Trail

Cohesive maintains full provenance tracking at every layer, creating a complete audit trail for CISO-level accountability:

**Pipeline Execution Audit (Layer 4)**
- Original user request (verbatim, never modified)
- Extracted explicit requirements
- AI-generated proposals (AIR and Manifest)
- Validation results (all checks with pass/fail)
- Human approval timestamp and approver identity
- Rejection reasons (if rejected)
- Agent attribution (which AI model, which version)

**Code Generation Audit (Layer 5)**
- Manifest version that triggered generation
- Timestamp and generator version
- Files created/modified
- Git commit hash

**Runtime Operation Audit (Layers 7-10)**
- Who performed the action
- What was changed (before/after values)
- When it occurred
- Why (user-provided reason or system trigger)
- Which API or interface was used

**Storage**: Immutable audit logs in PostgreSQL with retention policies

**Key principle**: Every decision—whether made by AI, code, or humans—is traceable. "Why did this happen?" always has an answer.

---

## Supporting Infrastructure

### Data Isolation Architecture

Cohesive uses **PostgreSQL schemas** for data isolation instead of tenant-based filtering. This provides cleaner separation, better performance, and simpler governance.

**Schema Structure:**

```
cohesive (database)
├── platform (shared entities)
│   └── users (authentication, audit trails)
├── emergency_mgmt (app-specific)
│   ├── incidents
│   ├── locations
│   └── resources
├── brca (app-specific)
│   ├── claims
│   └── documents
└── public (PostgreSQL default)
```

**Search Path Precedence:** `{app_schema}, platform, public`

Each database connection automatically sets its search_path:
```typescript
// In @cohesive/db connection pool
pool.on('connect', (client) => {
  client.query(`SET search_path TO ${config.schema}, platform, public`);
});
```

**Benefits:**

1. **No Middleware Enforcement Needed**
   - Schema isolation is PostgreSQL-native
   - No application-level WHERE tenant_id = ? filtering
   - Foreign key constraints enforce referential integrity

2. **Simpler Mental Model**
   - `SELECT * FROM users` → resolves to `platform.users`
   - `SELECT * FROM incidents` → resolves to `emergency_mgmt.incidents`
   - Apps can reference platform entities without schema prefix

3. **True Parallel Testing**
   - Each test gets isolated schema: `test_abc123, platform, public`
   - No test interference or cleanup issues
   - Helper: `tests/helpers/schema-test-helper.ts`

4. **Future Multi-Tenancy Ready**
   - Can add schema-per-tenant: `tenant_acme, platform, public`
   - Migration tooling applies changes across tenant schemas
   - Connection routing based on tenant context

**Platform Schema (`platform`):**

Shared entities across all applications:

```sql
CREATE SCHEMA platform;

CREATE TABLE platform.users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  external_auth_id VARCHAR(255),
  auth_provider VARCHAR(50) DEFAULT 'dev',
  roles TEXT[] DEFAULT '{}',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true
);
```

Seeded users:
- System user: `00000000-0000-0000-0000-000000000001`
- Dev user: `00000000-0000-0000-0000-000000000010`

**Audit Trail Integration:**

All generated entities reference `platform.users` for audit fields:

```sql
CREATE TABLE emergency_mgmt.incidents (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  created_by UUID REFERENCES platform.users(id),
  updated_by UUID REFERENCES platform.users(id),
  ...
);
```

Foreign key constraints ensure:
- Referential integrity across schemas
- Cascade behavior on user deletion
- Single source of truth for user identity

**Why Not tenant_id?**

Previous approach generated `tenant_id` columns but never enforced isolation:
- ❌ Column generated but unused in queries
- ❌ No middleware enforcement
- ❌ Required application-level filtering
- ❌ More complex to test (need tenant context)

Schema-based approach:
- ✅ PostgreSQL-native isolation
- ✅ No middleware needed
- ✅ Simpler testing (schema-per-test)
- ✅ Can add multi-tenancy when actually needed

**Migration:** See [migration-guides/remove-tenant-id.md](migration-guides/remove-tenant-id.md)

### Shared Packages (Monorepo Workspace)

Cohesive uses npm workspaces to provide shared platform libraries that all generated applications depend on. These packages ensure consistency across applications and prevent code duplication.

**Location**: `/packages/@cohesive/*`

### @cohesive/db

**Purpose**: Database utilities with governance-aware connection management

**Key exports**:
- `createPool()`: PostgreSQL connection pooling with schema-aware search_path
- `runMigration()`: Migration runner with transaction support
- `query()`: Parameterized query helpers with automatic tenant isolation

**Why it matters**: Every generated application uses the same connection logic, ensuring consistent tenant isolation and connection management.

### @cohesive/types

**Purpose**: Shared TypeScript interfaces and type definitions

**Key exports**:
- `BaseEntity`: Core entity structure (id, created_at, updated_at)
- `AuditableEntity`: Extends BaseEntity with audit fields
- `ApiError`, `ValidationError`, `NotFoundError`: Standardized error types
- `PaginatedResult<T>`: Consistent pagination structure
- `FindAllFilters`: Standard query filtering interface

**Why it matters**: Type safety across the entire stack. Generated code and custom code share the same type definitions.

### @cohesive/validation

**Purpose**: Reusable Zod schema helpers

**Key exports**:
- Common schemas: `uuid`, `datetime`, `email`, `url`
- Base entity schemas for composition
- Validation error formatting utilities

**Why it matters**: Consistent validation patterns across all generated APIs. Custom validators can compose these base schemas.

### @cohesive/ui

**Purpose**: Centralized design system with tokens, components, and utilities

**Key exports**:
- Design tokens (colors, spacing, typography)
- Component patterns (cards, badges, buttons, forms, tables)
- Utility classes (layout, effects, interactions)
- Status and priority color mappings

**Why it matters**: Generated UIs look consistent and professional. Applications can override tokens in `custom/styles/overrides.css` without duplicating the base system.

**Import order** (critical for style precedence):
1. `@cohesive/ui` (base design system)
2. App-specific overrides
3. PrimeVue theme
4. Vue initialization

---

## Key Flows

### Flow A: Manifest Creation (AI → Human Gate → Execution)

This flow shows how Cohesive admins use AI to create or modify manifests:

1. **User Request**: Admin describes intent in natural language ("Create an Incident entity with lifecycle and assignment capabilities")
2. **Planner (AI)**: Generates AIR (AI Intermediate Representation) with two sections:
   - `what_i_heard`: Only explicit user specifications
   - `what_i_plan`: Complete proposal including inferred defaults
3. **Draft Mode**: System shows proposal to user, iterates until confirmed
4. **Validator (Code)**: Runs 18 deterministic checks on AIR
5. **Human Gate**: Admin reviews exact proposal and approves/rejects
6. **Implementer (AI)**: Transforms approved AIR into deployable Manifest
7. **Validator (Code)**: Validates final Manifest structure
8. **Executor (Code)**: Commits Manifest to git (`manifests/{namespace}/{entity}.json`)
9. **Audit Log**: Records entire pipeline execution with full provenance

**Critical governance points**:
- AI never executes directly—always code validation first
- Human approval happens AFTER all AI work, BEFORE execution
- Intent fidelity ensures explicit specs are preserved
- Rejection stops the pipeline and surfaces errors to user

### Flow B: Code Generation (Manifest → Generated Applications)

This flow shows how manifests drive automatic code generation:

1. **Trigger**: Manifest changes detected (git commit or manual regeneration)
2. **Generators Read**: Load manifests + Pattern Library
3. **Route Generator**: Creates Express routers (one file per entity) in `apps/{app}/generated/api/routes/`
4. **Schema Generator**: Creates Zod validation schemas in `apps/{app}/generated/api/schemas/`
5. **Migration Generator**: Creates SQL DDL files in `apps/{app}/generated/api/migrations/`
6. **Repository Generator**: Creates database access layer in `apps/{app}/generated/api/repositories/`
7. **OpenAPI Generator**: Creates API specifications in `apps/{app}/generated/api/openapi/`
8. **UI Generator**: Creates Vue components in `apps/{app}/generated/web/components/`
9. **Validation Gate**: Checks generated code for correctness
10. **File System Write**: Outputs to `apps/{app}/generated/` (never `src/`)

**Key principle**: Generation is repeatable and safe. Generated directories can be deleted and regenerated at any time.

### Flow C: Customization (Generated → Custom Extensions)

This flow shows how developers extend generated applications:

1. **Generated Base**: Auto-generated code provides CRUD operations, UI components, API routes
2. **Custom Hooks**: Developers add lifecycle hooks in `apps/{app}/custom/hooks/`
   - Example: `before-create.ts` runs custom validation before entity creation
3. **Custom Validators**: Business-specific rules in `apps/{app}/custom/validators/`
   - Example: "Incidents require location if priority is Critical"
4. **Custom Policies**: RBAC overrides in `apps/{app}/custom/policies/`
   - Example: "Only supervisors can close incidents"
5. **Custom UI**: CSS overrides and component extensions in `apps/{app}/custom/styles/`
6. **Runtime Composition**: Server loads generated + custom, applies custom overrides

**Key principle**: Custom layer never modifies generated files. Regeneration cannot break custom code.

### Flow D: Application Usage (Users → APIs → Database)

This flow shows how both web and MCP interfaces use the same underlying APIs:

**Admin Operations (Layers 7 & 8)**:
1. **User Action**: Admin performs operation via Web UI or MCP chat
   - Web: Click "Create Incident" button, fill form, submit
   - MCP: Chat message "Create a high priority incident at 123 Main St"
2. **API Request**: Both interfaces call the same generated Express route
   - `POST /api/incidents` with JSON payload
3. **Validation Gate**: Zod schema validates request body (Checkpoint 4)
4. **Custom Hooks**: `before-create` hooks run (if defined)
5. **Repository Layer**: Generated repository executes SQL query
6. **Database**: PostgreSQL inserts record with tenant_id, audit fields
7. **Custom Hooks**: `after-create` hooks run (if defined)
8. **Audit Log**: Records operation (who, what, when, why)
9. **Response**: API returns created entity
10. **UI Update**: Web refreshes DataTable; MCP confirms in chat

**End-User Operations (Layers 9 & 10)**:
1. **User Action**: End user queries data via Web UI or MCP chat
   - Web: Search/filter incidents table
   - MCP: Chat message "Show me critical incidents in my zone"
2. **API Request**: `GET /api/incidents?priority=critical&zone=user_zone`
3. **Validation Gate**: Query parameters validated
4. **Scope Enforcement**: Repository adds WHERE clause for user's permissions
5. **Database**: PostgreSQL query with tenant + scope filters
6. **Response**: Returns only authorized records
7. **UI Display**: Web shows DataTable; MCP formats as conversation

**Key principle**: Web UI and MCP interfaces are peers—both use the same APIs, same validation, same permissions. MCP is not a privileged backdoor.

### Flow E: Validation (Cross-Cutting Checkpoints)

This flow shows validation happening at four distinct points across the architecture:

**Checkpoint 1: AIR Validation (Layer 4)**
- **When**: After Planner generates proposal, before Human Gate
- **What**: Checks AIR structure against Pattern Library
- **Enforces**:
  - Entity names not reserved
  - Field types are valid
  - Capabilities exist and don't conflict
  - Intent fidelity (explicit specs preserved)
- **On failure**: Stop pipeline, show error to admin, request clarification

**Checkpoint 2: Manifest Validation (Layer 4)**
- **When**: After Implementer creates Manifest, before Executor commits
- **What**: Validates complete manifest structure
- **Enforces**:
  - All required fields present
  - Lifecycle states and transitions valid
  - References resolve correctly
  - Change is rollback-safe
- **On failure**: Stop pipeline, show error to admin

**Checkpoint 3: Generated Code Validation (Layer 5)**
- **When**: After generators write code, before completion
- **What**: Validates generated file structure and content
- **Enforces**:
  - Code separation (nothing in `src/`)
  - One file per entity (not monolithic)
  - TypeScript compiles without errors
  - Imports resolve correctly
- **On failure**: Generation error, requires platform fix

**Checkpoint 4: Runtime Validation (Layers 7-10)**
- **When**: On every API request
- **What**: Validates request data and authorization
- **Enforces**:
  - Request body matches Zod schema
  - User has required permissions
  - Tenant isolation maintained
  - No privilege escalation
- **On failure**: Return 400/403 error to client

**Key principle**: Validation is defense-in-depth. Multiple checkpoints catch different classes of errors at appropriate layers.

---

## Governance Mechanisms

### Intent Fidelity: The Explicit Specification Rule

**Core Principle**: If the user explicitly stated it, the output must match exactly. No substitution, no "improvement," no inference.

**The Problem**: Traditional AI systems may silently modify user specifications when encountering constraints. User asks for entity "User", validator rejects (reserved name), AI retries with "AppUser" without telling the user. This breaks trust and creates unexpected results.

**Cohesive's Solution**: The system distinguishes between explicit and inferred specifications:

**Explicit Specifications** (Sacred):
- Entity name user stated: "Create entity called Incident"
- Field names user listed: "Add fields: title, priority, location"
- Capability selections: "Enable audit and assignment"

**Inferred Specifications** (AI Judgment):
- Field types when not specified: "title" → inferred as string
- Required vs optional: priority → inferred as required
- Default values: status → inferred default "open"

**Implementation**:

1. **Planner outputs two sections**:
   ```json
   {
     "what_i_heard": {
       "entity_name": "User",
       "explicit_capabilities": ["audit"],
       "explicit_fields": [{"name": "email"}]
     },
     "what_i_plan": {
       "entity": {
         "name": "User",
         "capabilities": ["audit"],
         "fields": [
           {"name": "email", "type": "string", "required": true}
         ]
       }
     }
   }
   ```

2. **Validator compares explicit specs to final output**:
   - Entity name matches? ✓ or ✗
   - All explicit fields present? ✓ or ✗
   - All explicit capabilities included? ✓ or ✗

3. **On mismatch**: Pipeline stops, surfaces exact discrepancy to user

**Example: Correct Behavior**:
```
User: "Create entity called User"
Validator: "User is a reserved name"
System: Shows error to user with options:
  - Choose different name
  - Override restriction (if authorized)
  - Cancel operation
```

**Example: Wrong Behavior** (prevented by intent fidelity):
```
User: "Create entity called User"
Validator: "User is a reserved name"
AI: [silently retries with "AppUser"]  ← VIOLATION
```

### Draft Mode: Iterative Refinement

**Core Principle**: Planning is iterative. Do not auto-submit to pipeline without user confirmation.

**The Problem**: If AI immediately submits proposals to the pipeline, users can't refine requirements without creating new pipeline runs. This wastes resources and creates audit clutter.

**Cohesive's Solution**: Draft mode separates refinement from execution:

**Draft Phase** (Outside Pipeline):
1. AI generates proposal showing `what_i_heard` + `what_i_plan`
2. User reviews proposal
3. User either:
   - Confirms → proceed to pipeline submission
   - Modifies → AI updates draft and loops back to step 2
   - Cancels → no pipeline run created

**Execution Phase** (Inside Pipeline):
4. User says "confirm" or "looks good"
5. Now and only now: submit to pipeline
6. Pipeline runs with validated, user-approved proposal

**Example Flow**:
```
User: "Create Incident entity with lifecycle"

AI: "Here's what I heard:
  - Entity name: Incident
  - Capabilities: lifecycle

  Proposed fields:
  - title (string, required)
  - status (choice: open, in_progress, resolved, closed)
  - priority (choice: low, medium, high, critical)

  Does this look right? Say 'confirm' to submit, or tell me what to change."

User: "Add a location field"

AI: "Updated draft:
  [shows previous fields + location (string, required)]

  Ready to submit?"

User: "Make location a reference to Location entity"

AI: "Updated draft:
  [shows location as reference field]

  Ready to submit?"

User: "Confirm"

AI: "Submitted to pipeline. Pipeline ID: abc-123"
```

**Key Benefits**:
- User refines requirements before creating audit records
- Fewer failed pipeline runs
- Clear user intent captured before execution
- No ambiguity about what user approved

**Enforcement**: The MCP interface (Layer 4) implements draft mode as a required workflow. Pipeline submission endpoints reject requests without explicit confirmation token.

---

## Summary and Conclusion

### The Complete Picture

Cohesive is a layered architecture where each layer has clear boundaries and responsibilities:

**Foundation (Layers 1-3)**: Governance Platform → Pattern Library → Manifest System
- Defines what can be built and enforces structural rules

**AI Interface (Layer 4)**: Cohesive Admin MCP
- Enables AI-assisted configuration with human oversight
- Implements draft mode and intent fidelity

**Code Generation (Layers 5-6)**: Generated Code → Custom Extensions
- Transforms manifests into working applications
- Separates generated code from custom business logic

**User Interfaces (Layers 7-10)**: Admin + End-User (Web + MCP)
- Provides multiple access patterns for different user roles
- All interfaces use the same validated APIs

**Cross-Cutting**: Validation Gates + Audit Trail
- Four checkpoints catch errors at appropriate layers
- Full provenance tracking for accountability

**Supporting**: Shared Packages
- Consistent infrastructure across all applications

### Core Governance Principles

1. **Separation of Concerns**: AI components generate proposals but cannot execute. Code components enforce rules but cannot be influenced by LLM output.

2. **Human in the Loop**: No AI output reaches production without human approval. Human Gate is positioned after all AI work, before execution.

3. **Intent Fidelity**: System preserves explicit user specifications exactly. No silent substitution or "improvement."

4. **Draft Before Commit**: Iterative refinement happens before pipeline submission, reducing failed runs and capturing clear intent.

5. **Defense in Depth**: Validation happens at four distinct checkpoints across the stack.

6. **Audit Everything**: Every decision—AI, code, or human—is traceable with full provenance.

7. **Code Separation**: Governance code and application code never mix, ensuring safe regeneration.

### Why This Architecture Matters

**For Security Teams (CISOs)**:
- No LLM output executes without deterministic code validation
- Every change has an audit trail with human attribution
- Tenant isolation enforced at multiple layers
- Rollback-safe by design

**For Developers**:
- AI accelerates configuration without bypassing governance
- Generated code provides 80% baseline, custom code adds 20% business logic
- Safe to regenerate—custom code protected by architecture
- Type-safe across entire stack

**For Business Stakeholders**:
- Faster application development without sacrificing control
- Reduced security review burden (governance enforced structurally)
- Clear accountability for every change
- AI assistance where it helps, human approval where it matters

### The Bottom Line

Cohesive proves that AI assistance and enterprise governance are not mutually exclusive. By architecting clear separation between AI proposal generation and deterministic rule enforcement, Cohesive enables rapid development while maintaining CISO-level accountability.

**"AI generates proposals. Code validates. Humans approve. Code executes."**

This is not a slogan—it's the architectural reality of every operation in the system.
