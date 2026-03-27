# Claude Code Implementation Guide: Phase 3 Fixes

> **Context:** This document provides specific implementation instructions for Claude Code to fix issues discovered during testing on 2025-01-25.
> 
> **Test Case That Failed:** User requested "Incident entity with lifecycle capabilities" → System created entity WITHOUT lifecycle, with wrong field types, using old capability names, and auto-submitted without confirmation.

---

## Priority 0: CRITICAL — Add Draft Mode (Don't Auto-Submit)

### The Problem

Current flow auto-submits to human review immediately:
```
User request → Planner → Validator → SUBMIT TO REVIEW (locked) → Can't fix mistakes
```

User said "lifecycle capabilities" but manifest only had `assignable`. **Once submitted, it's locked.** User's only option is to create a new entity or hope the reviewer fixes it.

### The Fix

Add a **draft/confirm** step before submission:

```
User request → Planner → SHOW DRAFT → User confirms → Validator → Submit to review
```

#### Step 1: Update MCP Tool Definition

**File:** `src/mcp/tools/create_entity.ts` (or equivalent)

```typescript
export const createEntityTool = {
  name: "create_entity",
  description: "Create a new entity. Returns a draft for user confirmation before submitting to review.",
  parameters: {
    type: "object",
    properties: {
      description: {
        type: "string",
        description: "Natural language description of the entity to create"
      },
      mode: {
        type: "string",
        enum: ["draft", "submit"],
        default: "draft",
        description: "draft = show for confirmation, submit = send to review pipeline"
      },
      draft_id: {
        type: "string",
        description: "Required when mode=submit. The draft ID to confirm and submit."
      }
    },
    required: ["description"]
  }
};
```

#### Step 2: Update Tool Handler

```typescript
async function handleCreateEntity(params: CreateEntityParams): Promise<CreateEntityResult> {
  const { description, mode = 'draft', draft_id } = params;
  
  if (mode === 'draft') {
    // Generate but DON'T submit
    const planner_output = await planner.plan(description);
    const draft = await drafts.save(planner_output);
    
    return {
      status: 'draft',
      draft_id: draft.id,
      what_i_heard: planner_output.what_i_heard,
      proposed_manifest: planner_output.what_i_plan,
      clarifying_questions: planner_output.questions,
      message: "Review the draft above. Reply 'confirm' to submit, or tell me what to change.",
      actions: ['confirm', 'modify', 'cancel']
    };
  }
  
  if (mode === 'submit') {
    // User confirmed — NOW submit to review
    const draft = await drafts.get(draft_id);
    const validation = await validator.validate(draft.manifest);
    
    if (!validation.valid) {
      return {
        status: 'validation_failed',
        errors: validation.errors,
        message: "Validation failed. Please fix these issues.",
        draft_id: draft.id
      };
    }
    
    const pipeline = await submitToReview(draft.manifest);
    return {
      status: 'submitted',
      pipeline_id: pipeline.id,
      message: "Submitted for human review."
    };
  }
}
```

#### Step 3: Update AI Agent Response Pattern

The AI agent should NOT auto-submit. Instead:

```
User: "Create Incident entity with lifecycle capabilities"

AI: "Here's what I heard:
  
  **Entity:** Incident
  **Capabilities:** lifecycle, assignment
  **Fields:**
  - number (integer, unique, required)
  - short_description (string, required)
  - long_description (text, optional)
  - assigned_to (reference → User)
  - priority (choice list: low, medium, critical)
  
  Does this look right? Say 'confirm' to submit for review, or tell me what to change."

User: "Change number to auto-increment"

AI: "Updated:
  - number (auto-increment integer, required)
  
  Ready to submit? Say 'confirm' or tell me more changes."

User: "Confirm"

AI: "Submitted for human review. Pipeline ID: pipeline-xxx"
```

---

## Priority 1: CRITICAL — Intent Fidelity Validation

### The Problem

User explicitly said "lifecycle capabilities" → Manifest had only `assignable` (not even `assignment`).

This is an **intent fidelity violation** that should have been caught by Validator.

### The Fix

#### Step 1: Update Planner Output Structure

**File:** `src/agents/planner/planner.ts`

```typescript
interface PlannerOutput {
  what_i_heard: {
    entity_name: string;
    explicit_capabilities: string[];   // ONLY what user said
    explicit_fields: Array<{
      name: string;
      type?: string;        // Only if user specified
      values?: string[];    // Only if user specified (e.g., "low, medium, critical")
      constraints?: string[]; // "unique", "required", etc.
    }>;
    ambiguities: string[];  // Things that need clarification
  };
  what_i_plan: AIR;
  clarifying_questions: string[];
}
```

Add to Planner system prompt:

```
CRITICAL: Extract what the user EXPLICITLY stated separately from what you infer.

Example:
User: "Create Incident with lifecycle capabilities and a unique Number field"

what_i_heard:
  entity_name: "Incident"
  explicit_capabilities: ["lifecycle"]  ← USER SAID THIS
  explicit_fields:
    - name: "Number", constraints: ["unique"]  ← USER SAID "unique"
  ambiguities: ["Number field type not specified - integer or string?"]

what_i_plan:
  entity: "Incident"
  capabilities: ["lifecycle", "audit"]  ← audit inferred, lifecycle REQUIRED
  fields:
    - name: "number", type: "integer", unique: true  ← type inferred

The Validator will REJECT if explicit_capabilities are missing from what_i_plan.
```

#### Step 2: Add Intent Fidelity Check to Validator

**File:** `src/agents/validator/validator.ts`

```typescript
function validateIntentFidelity(
  plannerOutput: PlannerOutput
): ValidationResult {
  const { what_i_heard, what_i_plan } = plannerOutput;
  const violations: string[] = [];

  // Check explicit capabilities are present
  for (const cap of what_i_heard.explicit_capabilities) {
    const normalized = normalizeCapabilityName(cap); // "lifecycle" → "lifecycle"
    if (!what_i_plan.capabilities?.includes(normalized)) {
      violations.push(
        `MISSING EXPLICIT CAPABILITY: User requested "${cap}" but manifest doesn't include it`
      );
    }
  }

  // Check entity name matches
  if (what_i_heard.entity_name) {
    if (what_i_plan.entity?.name?.toLowerCase() !== what_i_heard.entity_name.toLowerCase()) {
      violations.push(
        `ENTITY NAME MISMATCH: User said "${what_i_heard.entity_name}", manifest has "${what_i_plan.entity?.name}"`
      );
    }
  }

  // Check explicit fields are present
  for (const field of what_i_heard.explicit_fields) {
    const manifestField = what_i_plan.fields?.find(
      f => f.name.toLowerCase() === field.name.toLowerCase()
    );
    
    if (!manifestField) {
      violations.push(`MISSING EXPLICIT FIELD: User requested "${field.name}" but it's not in manifest`);
      continue;
    }
    
    // If user specified type, it must match
    if (field.type && manifestField.type !== field.type) {
      violations.push(
        `FIELD TYPE MISMATCH: User specified "${field.name}" as ${field.type}, manifest has ${manifestField.type}`
      );
    }
    
    // If user specified values, they must be present
    if (field.values && field.values.length > 0) {
      const manifestValues = manifestField.values || manifestField.enum || [];
      for (const val of field.values) {
        if (!manifestValues.includes(val)) {
          violations.push(
            `MISSING FIELD VALUE: User specified "${val}" for ${field.name}, not in manifest`
          );
        }
      }
    }
  }

  return {
    valid: violations.length === 0,
    check: 'intent_fidelity',
    violations,
    severity: 'error'  // Always an error, never a warning
  };
}
```

---

## Priority 2: Ask Clarifying Questions

### The Problem

User said "unique Number field" — AI assumed string. Should have asked.

### The Fix

#### Step 1: Add Ambiguity Detection to Planner

```typescript
function detectAmbiguities(request: string, draft: AIR): string[] {
  const questions: string[] = [];
  
  // Check for fields without explicit types
  for (const field of draft.fields) {
    if (field.type_was_inferred) {
      if (field.name.toLowerCase().includes('number') || field.name.toLowerCase().includes('id')) {
        questions.push(
          `You mentioned a "${field.name}" field. Should this be:\n` +
          `  1. Auto-incrementing integer (INC-001, INC-002...)\n` +
          `  2. User-entered integer\n` +
          `  3. String pattern (e.g., "INC-2025-0001")`
        );
      }
    }
  }
  
  // Check for choice-like fields
  for (const field of draft.fields) {
    if (field.has_explicit_values) {
      questions.push(
        `For "${field.name}" with values [${field.values.join(', ')}]:\n` +
        `  - Should this use an existing choice list pattern?\n` +
        `  - Or create a new choice list?`
      );
    }
  }
  
  return questions;
}
```

#### Step 2: Planner Should Check Pattern Library

Before generating fields, query existing patterns:

```typescript
async function plan(request: string): Promise<PlannerOutput> {
  // Check if relevant patterns exist
  const existingPatterns = await patternLibrary.search([
    'priority', 'incident', 'number', 'choice list'
  ]);
  
  // Include in context for generation
  const context = {
    request,
    available_patterns: existingPatterns,
    instruction: "Use existing patterns when available. Flag if a pattern should exist but doesn't."
  };
  
  // ... generate draft
}
```

---

## Priority 3: Fix Capability Naming

### The Problem

Manifest showed `assignable` instead of `assignment`.

### The Fix

Global find/replace across codebase:

```bash
# Run from project root
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) -exec sed -i 's/"auditable"/"audit"/g' {} +
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) -exec sed -i 's/"assignable"/"assignment"/g' {} +
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) -exec sed -i 's/"escalation_capable"/"escalation"/g' {} +
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) -exec sed -i 's/"approval_capable"/"approval"/g' {} +
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) -exec sed -i 's/"sla_capable"/"sla"/g' {} +
```

Update type definitions:

```typescript
// src/air/types.ts
type Capability = 
  | 'audit'       // was: auditable
  | 'assignment'  // was: assignable
  | 'escalation'  // was: escalation_capable
  | 'approval'    // was: approval_capable
  | 'sla'         // was: sla_capable
  | 'lifecycle';
```

---

## Priority 4: Rejection Handling (Original Issue)

### The Problem

When Validator rejects (e.g., "User" is reserved), Claude Code auto-retries with fabricated value.

### The Fix

Already covered in Priority 0 (draft mode), but add explicit rule:

**File:** `src/agents/planner/system-prompt.ts` (or wherever prompts live)

Add to system prompt:

```
REJECTION HANDLING RULES:

When validation fails or a request is rejected:
1. STOP — Do not retry automatically
2. SHOW — Display the exact error to the user
3. ASK — Let the user decide what to do
4. NEVER FABRICATE — Do not substitute values the user explicitly specified

Example:
  User: "Create entity called User"
  Validation: REJECTED - "User" is reserved
  
  WRONG: Retry with "Employee"
  RIGHT: "The name 'User' is reserved. Would you like to choose a different name?"
```

---

## Priority 5: Choice List / Pattern Support

### The Problem

User said "priority (with low, medium, critical)" → AI made it `enum` not a proper choice list pattern.

### The Fix

#### Step 1: Define Choice List Pattern

**File:** `src/patterns/field-patterns/choice-list.ts`

```typescript
export interface ChoiceListPattern {
  type: 'choice_list';
  name: string;
  values: Array<{
    value: string;
    label: string;
    order: number;
    active: boolean;
  }>;
  allow_custom: boolean;
  default_value?: string;
}

// Common choice lists that should be reusable
export const COMMON_CHOICE_LISTS = {
  priority: {
    name: 'priority',
    values: [
      { value: 'low', label: 'Low', order: 1, active: true },
      { value: 'medium', label: 'Medium', order: 2, active: true },
      { value: 'high', label: 'High', order: 3, active: true },
      { value: 'critical', label: 'Critical', order: 4, active: true }
    ],
    allow_custom: false,
    default_value: 'medium'
  },
  status: {
    name: 'status',
    values: [
      { value: 'draft', label: 'Draft', order: 1, active: true },
      { value: 'active', label: 'Active', order: 2, active: true },
      { value: 'closed', label: 'Closed', order: 3, active: true }
    ],
    allow_custom: false
  }
};
```

#### Step 2: Planner Should Recognize Choice List Requests

When user specifies values like "low, medium, critical", Planner should:

1. Check if a matching choice list exists
2. If yes → reference it
3. If no → propose creating one

```typescript
// In Planner
if (field.has_enumerated_values) {
  const existingList = await patternLibrary.findChoiceList(field.values);
  
  if (existingList) {
    field.type = 'choice_list';
    field.choice_list_ref = existingList.name;
  } else {
    field.type = 'choice_list';
    field.choice_list_definition = {
      name: `${entityName}_${field.name}`,
      values: field.values.map((v, i) => ({ value: v, label: v, order: i, active: true }))
    };
    clarifying_questions.push(
      `Should "${field.name}" use a new choice list, or should this become a reusable pattern?`
    );
  }
}
```

---

## Priority 6: Update Pipeline Run Schema

**File:** Database migration

```sql
-- Add columns for intent fidelity tracking
ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  original_user_request TEXT;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  what_i_heard JSONB;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  what_i_plan JSONB;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  clarifying_questions JSONB;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  fidelity_check_result JSONB;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  draft_confirmed_at TIMESTAMPTZ;

ALTER TABLE pipeline_runs ADD COLUMN IF NOT EXISTS 
  draft_confirmed_by TEXT;

-- Add draft status
ALTER TABLE pipeline_runs 
  DROP CONSTRAINT IF EXISTS pipeline_runs_status_check;

ALTER TABLE pipeline_runs 
  ADD CONSTRAINT pipeline_runs_status_check 
  CHECK (status IN ('draft', 'confirmed', 'validating', 'review', 'approved', 'rejected', 'executing', 'completed', 'failed'));
```

---

## Priority 7: Human Gate Position Verification

### Correct Flow

```
User Request
    ↓
Planner (LLM) → generates draft with what_i_heard + what_i_plan
    ↓
[DRAFT MODE] → User reviews, confirms or modifies
    ↓
User Confirms
    ↓
Validator (CODE) → checks AIR + intent fidelity
    ↓
Implementer (LLM) → generates Manifest
    ↓
Validator (CODE) → checks Manifest
    ↓
Human Gate → admin reviews EXACT manifest
    ↓
Executor (CODE) → deploys
```

**Key points:**
1. Draft confirmation happens BEFORE validation
2. Human Gate happens AFTER all LLM work
3. Nothing runs between Human Gate approval and Executor

---

## Files Summary

| File | Action | Priority |
|------|--------|----------|
| `src/mcp/tools/create_entity.ts` | Add draft/submit mode | P0 |
| `src/agents/planner/planner.ts` | Add what_i_heard output | P1 |
| `src/agents/planner/system-prompt.ts` | Add rejection handling rules | P1 |
| `src/agents/validator/validator.ts` | Add intent fidelity check | P1 |
| `src/agents/validator/checks/intent-fidelity.ts` | New file | P1 |
| `src/air/types.ts` | Rename capabilities | P3 |
| `src/patterns/field-patterns/choice-list.ts` | New file | P5 |
| Database migration | Add draft columns | P6 |
| All test files | Update capability names | P3 |

---

## Testing Checklist

### Draft Mode Tests (P0)

- [ ] `create_entity` with mode=draft returns draft, NOT submitted
- [ ] Draft shows `what_i_heard` for user to verify
- [ ] User can modify draft before confirming
- [ ] Only `mode=submit` with `draft_id` submits to review
- [ ] Cannot modify after submission

### Intent Fidelity Tests (P1)

- [ ] User says "lifecycle capabilities" → manifest MUST have lifecycle
- [ ] User says "Number field" → manifest has field named "number" (case-insensitive)
- [ ] User says "priority with low, medium, critical" → all three values present
- [ ] Missing explicit capability → validation FAILS
- [ ] Missing explicit field → validation FAILS

### Clarifying Questions Tests (P2)

- [ ] Ambiguous field type → asks for clarification
- [ ] Enumerated values → asks about choice list pattern
- [ ] "unique" constraint → asks integer vs string

### Capability Naming Tests (P3)

- [ ] All 367 existing tests still pass
- [ ] `assignment` capability works (not `assignable`)
- [ ] `lifecycle` capability works
- [ ] Old names rejected with helpful error

### Rejection Handling Tests (P4)

- [ ] Reserved entity name → stops, shows error, asks user
- [ ] Reserved field name → stops, shows error, asks user
- [ ] Does NOT auto-retry with different value
- [ ] Does NOT fabricate substitute values

### Choice List Tests (P5)

- [ ] User specifies values → creates choice list, not enum
- [ ] Existing choice list found → references it
- [ ] New choice list → asks if should be reusable pattern

---

## Success Criteria

**The Acid Test:**

```
User: "Create an Incident entity with lifecycle capabilities and a unique Number field, 
       priority with low, medium, critical"

Expected:
1. AI shows draft with what_i_heard:
   - entity: Incident
   - capabilities: [lifecycle]
   - fields: Number (unique), priority (values: low, medium, critical)

2. AI asks: "Should Number be auto-increment integer or string pattern?"

3. User: "Auto-increment"

4. AI shows updated draft

5. User: "Confirm"

6. Validation passes (lifecycle IS in manifest)

7. Submitted for human review with ALL explicit requirements preserved
```

**FAIL conditions:**
- Manifest missing lifecycle capability
- Number field is string instead of integer
- Priority is enum instead of choice list
- Auto-submitted without user confirmation
- Any explicit user value changed or missing
