# Cohesive Platform Taxonomy

> **Purpose:** Canonical definitions for all platform terminology. No new terms without explicit decision.
> 
> **Last Updated:** January 25, 2026

---

## Architecture Layers

> **For complete architecture details:** See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full 10-layer governance model, validation gates, and key flows.

### AI Layer
The components that use LLMs: Planner and Implementer. These agents generate proposals (AIR, Manifests) but cannot execute anything. AI output is treated as **untrusted data**.

### Platform Layer
The components that are deterministic code: Validator and Executor. These enforce all governance rules. Platform code is the same whether configuration comes from AI or manual admin UI.

### Human Gate
The approval checkpoint before execution. Human reviews the final manifest — the exact thing that will be deployed. Nothing runs after approval except deterministic code execution.

**Key principle:** AI generates. Code validates. Humans approve. Code executes.

---

## Core Concepts

### Pattern Library
The complete set of approved, vetted building blocks. **The Bible.** AI Admin can freely use anything in the Pattern Library. Adding new patterns requires human approval.

### Pattern
A pre-approved building block definition. The concept/specification of how to build something correctly. Patterns are grouped by category.

### Pattern Category
A grouping of patterns by domain:
- Field Patterns (choice list, reference, currency, etc.)
- UI Patterns (TBD)
- Behavior Patterns (TBD)
- *(others TBD)*

### [TBD - THE THING]
A specific instantiation of a Pattern. The actual object created from a Pattern definition.

**Status:** Term not yet decided. Candidates rejected: Asset (EM conflict), Definition (describes, not the thing), Instance (overloaded), Component (vague), Object (overloaded). Element is a maybe.

---

## Data Architecture

### Entity
A platform-managed data object. More than just a database table — includes:
- The table itself
- Audit fields (auto-added)
- Capability infrastructure
- Change tracking (if auditable)
- History table (if versioned)

### Field
An attribute on an Entity. Every field follows a Field Pattern (choice list, reference, currency, date, etc.).

### Capability
A bindable behavior that attaches to an Entity. Capabilities are pre-approved and vetted. **Named as nouns, not verbs or adjectives.**

| Capability | What It Does |
|------------|--------------|
| `audit` | Tracks every change with who/what/when/why |
| `assignment` | Assigns records to users/groups |
| `escalation` | Auto-escalates based on time or conditions |
| `approval` | Requires approval before state transitions |
| `sla` | Tracks deadlines, warns on breach |
| `lifecycle` | State engine with valid states and transitions |

**Usage examples:**
- "Add audit to this entity"
- "This entity has assignment"
- "Enable escalation on Incident"

### Lifecycle
A state engine for an Entity. Defines valid states and transitions. **Not all entities require lifecycle** — only task-type entities that move through workflow states.

Lifecycle is a Capability (named `lifecycle`), not a separate concept.

### Template
A pre-bundled selection of Capabilities for convenience. Templates are shortcuts, not constraints — they accelerate common patterns without forcing inheritance.

| Template | Pre-selected Capabilities | Use For |
|----------|---------------------------|---------|
| Task | lifecycle, audit, assignment | Entities that move through workflow states |
| Lookup | audit | Simple reference/configuration data |

Templates are optional accelerators. Developers can ignore them and hand-pick capabilities every time.

---

## Multi-Agent System

### Pipeline
The multi-agent flow for AI Admin operations: Planner → Validator → Human Gate → Implementer → Validator → Executor.

**Note:** Confirm this doesn't conflict with any emergency management terminology.

### Agent
One of the four actors in the Pipeline:
- **Planner** — understands intent, generates AIR. Cannot validate or execute.
- **Validator** — checks safety, policy, schema. Cannot modify or generate.
- **Implementer** — transforms AIR to Manifest. Cannot validate or execute.
- **Executor** — deploys approved Manifests. Cannot skip review.

### AIR (AI Intermediate Representation)
The structured output from the Planner. A platform-agnostic representation of intent that the Validator can check and the Implementer can transform.

### Manifest
The deployable configuration produced by the Implementer. What actually gets executed against the platform.

### Human Gate
The approval checkpoint in the Pipeline. Required by default for structural changes. Surfaces in Human Review UI.

---

## Governance

### Intent Fidelity
Validation that the generated output matches the user's original request. The system must never substitute, fabricate, or modify user-specified values without explicit approval.

Intent fidelity requires:
1. Storing the original user request with every pipeline run
2. Extracting explicit requirements (what user stated verbatim)
3. Comparing generated output against explicit requirements
4. Binary pass/fail for explicit specifications — no subjective judgment

### Explicit Specification Rule
> **If the user explicitly stated it, the output must match exactly. No substitution, no "improvement," no inference. Violation = pipeline stop, surface to user.**

| Specification Type | Example | Rule |
|--------------------|---------|------|
| Explicit | "Create entity called User" | Sacred. Must match exactly. |
| Inferred | (AI decides field is required) | AI judgment within Pattern defaults |

When a constraint prevents fulfilling an explicit specification:
- Do NOT retry with modified values
- Do NOT substitute alternatives
- STOP the pipeline
- Surface the constraint to the user
- Ask for user decision

### Conflict Detection
Prevents incompatible Capability combinations from being applied to an Entity.

### Condition Evaluation
Determines when Capabilities activate based on record state.

### Trace
An explanation of platform decisions. Answers "why did X happen?" or "why didn't X happen?"

---

## Audit Requirements

Every pipeline run must store:

| Field | Purpose |
|-------|---------|
| `original_user_request` | Verbatim user input — never modified |
| `explicit_requirements` | Parsed explicit specifications from user request |
| `generated_manifest` | What the AI produced |
| `fidelity_check_result` | Comparison of explicit requirements vs. output |
| `validation_results` | All validation checks with pass/fail |
| `rejection_reason` | If rejected, why |
| `agent_attribution` | Which agent produced each output |

This audit trail enables:
- Intent fidelity verification after the fact
- Tracing where output diverged from user request
- Model-agnostic accountability (any LLM, same audit requirements)

---

## Terms NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Asset | Conflicts with emergency management domain (tracked assets = real-world resources) | [TBD] or specific type name |
| Object | Overloaded | Entity, Field, or specific type |
| Table | Use only when referring to literal database table | Entity (for platform-managed concept) |
| Instance | Overloaded with data records | [TBD] or be specific |

---

## Open Questions

1. **THE THING** — What do we call an instantiation of a Pattern?
2. **Pipeline** — Does this term conflict with EM domain terminology?
3. **Ambiguity threshold** — When should AI ask for clarification vs. use Pattern defaults?

---

## Change Log

| Date | Change | Decision By |
|------|--------|-------------|
| 2025-01-25 | Initial taxonomy created | Rob + Claude |
| 2025-01-25 | Capabilities renamed from verbs to nouns (auditable → audit) | Rob |
| 2025-01-25 | Added Template concept (pre-bundled capability sets) | Rob + Claude |
| 2025-01-25 | Confirmed Lifecycle is a Capability, not separate concept | Rob + Claude |
| 2025-01-25 | Added Intent Fidelity and Explicit Specification Rule | Rob + Claude |
| 2025-01-25 | Added Audit Requirements section | Rob + Claude |
| 2025-01-25 | Added Architecture Layers (AI Layer, Platform Layer, Human Gate) | Rob + Claude |
| 2025-01-25 | Confirmed Human Gate position: after final validation, before execution | Rob |
