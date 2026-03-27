# Cohesive Platform - Learnings Log

This document captures insights, decisions, and questions that arise during development.

## Phase 1: Single Entity Proof - COMPLETED

### Task 1: Project Setup
- Project initialized with TypeScript strict mode, ESM modules
- Using Express 5 for API (note: param types are `string | string[]`, requires casting)
- PostgreSQL 16 via Docker for local development
- Zod v4 for runtime validation (note: errors accessed via `.issues` not `.errors`)

### Task 2: Core Types
- Zod schemas provide both runtime validation and TypeScript type inference
- `EntityManifestSchema` validates manifests with fields, capabilities, lifecycle
- `TraceBuilder` class provides fluent API for building execution traces
- Kept types focused - avoided over-engineering with too many abstractions

### Task 3: Database Schema
- Four tables: `manifests`, `records`, `traces`, `scheduled_actions`
- JSONB columns for flexible data storage (manifest content, record data, trace entries)
- GIN indexes on JSONB for efficient queries
- CASCADE delete from records to traces keeps data consistent

### Task 4: Auditable Capability
- First capability proved the pattern works
- Provides managed fields: `created_at`, `created_by`, `updated_at`, `updated_by`
- No required fields - works on any entity
- Simple but demonstrates the capability contract model

### Task 5: Capability Evaluator
- `evaluateCapabilities()` determines which capabilities activate based on record state
- Supports three binding types: `always`, `never`, `conditional`
- Conditional bindings use expression evaluation (==, !=, >, <, in, is_null, etc.)
- Every evaluation generates trace entries for debugging

### Task 6: Assignable Capability
- Tracks assignment lifecycle: `assigned_to`, `assigned_at`, `assigned_by`
- Maintains `assignment_history` as JSON array for audit trail
- Provides `assign` and `unassign` actions
- Interacts with escalation capability (assignment cancels pending escalation)

### Task 7: Escalation Capability
- Conditional capability - only activates when `urgency == "immediate"`
- Schedules escalation based on `threshold_minutes` config
- Cancels pending escalation when record is assigned
- Demonstrates capability interactions working correctly

### Task 8: REST API
- Full CRUD for manifests, records, traces
- Capability execution integrated into record create/update/transition
- "Why" endpoint explains capability activation: `GET /api/traces/why/:recordId/:capability`
- Returns trace with execution history and condition evaluations

### Task 9: Database Integration
- Dual-mode storage: in-memory (default) or PostgreSQL
- Server detects `DATABASE_URL` or `DB_HOST` to enable database mode
- Health endpoint shows storage mode: `{"storage":"memory"|"database"}`
- All routes work identically in both modes

---

## Answers to Key Questions

### 1. Does the manifest schema feel right for expressing behaviors?

**Yes, with some observations:**
- The YAML format is readable and declarative
- Capability bindings with `always`/`conditional`/`never` are intuitive
- The `when` clause for conditions is simple but powerful
- Lifecycle definitions cleanly separate state machine from capability logic

**Potential improvements:**
- Could add `description` fields for documentation
- Might want `tags` or `categories` for organizing capabilities
- Complex conditions (AND/OR) would need schema extension

### 2. Is the capability evaluation logic clear and testable?

**Yes:**
- `evaluateCapabilities()` is a pure function - easy to unit test
- Clear separation between evaluation (which capabilities activate) and execution (what they do)
- 23 tests cover the evaluator with various condition types
- The registry pattern makes capabilities pluggable and mockable

**What makes it work:**
- Capabilities are registered once, looked up by name
- Each capability has a clear contract (requires/provides)
- Execution context passed to hooks contains everything needed

### 3. Does the trace provide enough context for debugging?

**Yes:**
- Every capability evaluation is traced with `capability_activated` or `capability_skipped`
- Condition evaluations include the expression, field values, and result
- Action execution includes parameters and results
- The "why" endpoint makes it easy to answer "why did X happen?"

**Example trace entry:**
```json
{
  "type": "capability_activated",
  "capability": "escalation_capable",
  "detail": "escalation_capable activated (condition met: urgency == \"immediate\")",
  "condition": {
    "expression": "urgency == \"immediate\"",
    "values": {"urgency": "immediate"},
    "result": true
  }
}
```

### 4. What's awkward or needs rethinking?

**Minor issues encountered:**
- Express 5 types for params are `string | string[]` - requires casting everywhere
- Zod v4 changed error access from `.errors` to `.issues` - caught by TypeScript
- Capability initialization needs to prevent double-registration (used `initialized` flag)

**Architecture considerations for Phase 2:**
- Capability interactions are currently implicit (escalation checks assignment)
- Might want explicit interaction declarations in manifests
- Scheduled actions need a background job processor (not implemented yet)
- Multi-entity relationships will need reference resolution

---

## Decisions Made

| Decision | Rationale | Date |
|----------|-----------|------|
| ESM modules | Modern Node.js standard, better tree-shaking | Initial |
| Vitest over Jest | Faster, better ESM support, similar API | Initial |
| Zod v4 for validation | Type inference, good error messages, composable | Task 2 |
| Express 5 | Stable, well-documented, async middleware support | Task 1 |
| Dual-mode storage | Allows development without Docker, prod uses Postgres | Task 9 |
| Port 4000 default | Avoids conflicts with common dev servers on 3000 | Task 9 |
| TraceBuilder fluent API | Makes trace construction readable and less error-prone | Task 2 |
| Capability registry pattern | Decouples capability definitions from execution engine | Task 4 |

---

## Test Coverage Summary

- **104 tests passing**
- Schema validation: 6 tests
- Capability registry: 13 tests
- Auditable capability: 14 tests
- Assignable capability: 19 tests
- Escalation capability: 20 tests
- Evaluator: 23 tests
- End-to-end scenarios: 9 tests

---

## Phase 1 Success Criteria - All Met

- [x] Can load a manifest from YAML file
- [x] Can store manifest in Postgres (when enabled)
- [x] Can create a record via API
- [x] Capabilities evaluate correctly based on conditions
- [x] Trace captures capability evaluation
- [x] Can query trace: "why was escalation skipped/activated?"
- [x] All tests pass

---

## Future Considerations

- [ ] Background job processor for scheduled actions (escalation timers)
- [ ] Consider adding OpenTelemetry for production tracing
- [ ] Capability versioning strategy for upgrades
- [ ] Multi-entity relationships and reference resolution
- [ ] Visual trace explorer UI
- [ ] Manifest change tracking and rollback
