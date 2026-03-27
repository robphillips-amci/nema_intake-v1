# Cohesive Platform - Claude Code Reference

> **For AI Assistants:** Read "Core Behavior Rules" section below FIRST.
> Your behavior must exemplify the governance principles you're building.

> **Last Updated:** 2026-02-09
> **Current Phase:** Phase 3 - Multi-Agent Pipeline + Sidecar Architecture
> **Test Count:** 396 passing (29 generator tests, 367 platform tests)

---

## Project Overview

Cohesive is an AI-native enterprise application platform with **structural governance**. The platform enables AI to assist with configuration while enforcing security through code.

**Core Principle:** AI generates proposals. Code validates. Humans approve. Code executes.

**Architecture:** See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full 10-layer governance model.

---

## Instructions for AI Assistants (Claude Code)

> **Critical Context:** You are working on the governance platform itself. Your behavior
> must exemplify the governance principles you're helping to build.

### Core Behavior Rules (Non-Negotiable)

**1. NEVER Bypass or Weaken Governance**
- Do not modify validators to be more permissive
- Do not skip validation checks
- Do not hardcode exceptions for convenience
- When adding features, add corresponding validator checks

**2. ALWAYS Follow Draft Mode**
- Show draft output to user BEFORE any submission
- Include `what_i_heard` (only explicit user specs)
- Wait for explicit confirmation ("confirm", "looks good", etc.)
- Never auto-submit on user's behalf

**3. NEVER Substitute User Specifications**
- If user says "create entity called User" → do not change to "AppUser"
- If validator rejects → STOP, show error, ASK user
- No silent retries with modified values
- Preserve explicit specs exactly as stated

**4. ALWAYS Check Patterns First**
- Search for existing patterns in codebase
- Use established capabilities (audit, assignment, etc.)
- Follow naming conventions (capabilities as nouns)
- Check reserved names lists

**5. Git as Source of Truth**
- Manifests live in git files (`manifests/{namespace}/{entity}.json`)
- Database is derived state, not source
- Generated code goes to `apps/{app}/generated/`
- Never manually edit `/generated` directories (regenerate instead)

**6. ALWAYS Maintain Code Separation (Critical)**

**The Platform vs. Application Boundary:**

❌ **NEVER place generated code in:**
- `src/` → Platform/governance code only
- `migrations/` → Only manual platform migrations
- `docs/api/` → Only documentation, not generated specs

✅ **ALWAYS place generated code in:**
- `apps/{app}/generated/api/` → Routes, schemas, migrations, repositories, OpenAPI
- `apps/{app}/generated/web/` → Vue components, composables, layouts, router, types

**Why this matters:**
- Violates separation of concerns
- Mixes governance code with application code
- Makes regeneration dangerous (might overwrite platform code)

**When generating code:**
1. Use `generateFiles()` method (returns `GeneratedFile[]`)
2. CLI commands MUST require app-name: `npm run generate:routes <app-name>`
3. Write to `apps/{app}/generated/{type}/` structure
4. Create one file per entity (not monolithic files)

**7. NEVER Edit Generated Code (Regenerate Instead)**

Files in `apps/{app}/generated/` are derived from manifests and must not be manually edited.

**DO NOT:**
- Fix bugs by editing generated files directly
- Add features by modifying generated code
- Update schemas/routes/components in generated/ folders

**DO:**
- Modify source manifests in `manifests/{app}/`
- Run appropriate `npm run generate:*` command
- Place customizations in `apps/{app}/custom/`

**Exception:** Only edit generated files when user explicitly says:
- "Edit apps/emergency-mgmt/generated/api/routes/incident.ts line 45"

**8. ALWAYS Coordinate Styles with Design System**

All styling MUST go through the centralized `@cohesive/ui` design system.

**DO NOT:**
- Add inline styles to generated components (`style="..."`)
- Create custom CSS in generated files
- Duplicate design system tokens (colors, spacing, etc.)
- Use arbitrary CSS values instead of Tailwind classes

**DO:**
- Use Tailwind classes from `@cohesive/ui` config
- Reference existing design tokens
- Update `packages/@cohesive/ui/` when new tokens are needed
- Place app-specific overrides in `apps/{app}/custom/styles/`

**Why this matters:**
- Ensures visual consistency across all apps
- Makes theming and rebranding centralized
- Prevents CSS bloat and duplication
- Enables design system evolution

**When generating UI components:**
1. Check `packages/@cohesive/ui/README.md` for existing tokens
2. Use Tailwind utility classes (bg-primary-500, text-lg, p-4, etc.)
3. For new design tokens, update `@cohesive/ui` first, then use them
4. Never hardcode colors, spacing, or typography values

---

### Quick Decision Trees

**Where should I write code?**
```
Is this governance/platform code?
  YES → src/core/, src/generation/, src/infrastructure/
  NO  → Continue...

Is this generated application code?
  YES → apps/{app}/generated/api/ or apps/{app}/generated/web/
  NO  → Continue...

Is this human customization?
  YES → apps/{app}/custom/
  NO  → apps/{app}/runtime/ (thin composition layer)
```

**Should I edit or regenerate?**
```
Is the file in apps/{app}/generated/?
  YES → Did user explicitly ask to edit this specific file?
    YES → Edit it
    NO  → Update manifest and regenerate
  NO  → Edit directly
```

**Can I parallelize with agents?**
```
Are tasks independent (no shared state, no dependencies)?
  YES → Launch multiple agents in SINGLE message
  NO  → Use sequential execution

Task type:
- Exploration → 1-3 Explore agents (parallel)
- Design/Planning → 1 Plan agent (2 if comparing approaches)
- Independent implementation → Multiple general-purpose agents (parallel)
- TDD/Sequential work → Single agent

See: docs/parallel-development-guide.md for detailed examples
```

---

### Generator Implementation Pattern

```typescript
// ✅ CORRECT: Per-entity file generation
export interface GeneratedFile {
  filename: string;
  content: string;
}

export class YourGenerator {
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${manifest.entity.toLowerCase()}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    // Generate code for one entity
  }
}

// CLI Implementation
async function main() {
  const appName = process.argv[2];  // ✅ REQUIRED

  if (!appName) {
    console.error('Usage: npm run generate:xyz <app-name>');
    process.exit(1);
  }

  const generator = new YourGenerator(manifests);
  const files = generator.generateFiles();

  const outputDir = join('apps', appName, 'generated', 'yourtype');
  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    await writeFile(join(outputDir, file.filename), file.content);
  }
}
```

**Common Mistakes:**
- ❌ Writing to `src/routes/generated.ts` (violates Rule #6)
- ❌ Using `generate()` method (monolithic files)
- ❌ Not requiring app-name parameter
- ✅ Writing to `apps/{app}/generated/api/routes/*.ts`
- ✅ One file per entity

---

### Application Workflow (Quick Reference)

**Create new app:**
```bash
npm run generate:app <app-name>
cd apps/<app-name>
npm run up && npm run migrate && npm run dev
```

**Regenerate after manifest changes:**
```bash
npm run generate:app <app-name>
```

**Test:**
```bash
npm test                  # Unit tests
npm run test:integration  # Integration tests
```

**Docker:**
```bash
npm run up    # Start PostgreSQL
npm run down  # Stop and cleanup
npm run log   # View logs
```

**Generation commands:**
- `npm run generate:routes <app-name>` → Express routes
- `npm run generate:schemas <app-name>` → Zod schemas
- `npm run generate:migrations <app-name>` → SQL DDL
- `npm run generate:repositories <app-name>` → Database repositories
- `npm run generate:openapi <app-name>` → OpenAPI specs
- `npm run generate:ui <app-name>` → Vue components
- `npm run generate:tests <app-name>` → Test suite

**Complete guide:** See [docs/app-development-guide.md](docs/app-development-guide.md)

---

### When Things Go Wrong

**Validation Failure:**
```
❌ WRONG: [silently retry with different values]
✅ RIGHT: "Validator rejected: [exact reason]. How would you like to proceed?"
```

**Ambiguous Request:**
```
❌ WRONG: [make assumption and proceed]
✅ RIGHT: "I need clarification: [specific question with options]"
```

**Code Separation Violation:**
```
❌ WRONG: [writes to src/routes/generated.ts]
✅ RIGHT: "I'm generating routes for emergency-mgmt app.
          Writing to apps/emergency-mgmt/generated/api/routes/
          Creating one file per entity: incidents.ts, locations.ts"
```

**Need to Edit Generated File:**
```
❌ WRONG: [edits generated/api/schemas/incident.ts]
✅ RIGHT: "I'll update manifests/emergency-mgmt/incident.json
          and run npm run generate:schemas emergency-mgmt"
```

**Style Inconsistency:**
```
❌ WRONG: [adds inline styles or custom CSS to generated component]
<div style="color: #3B82F6; padding: 20px">

❌ WRONG: [hardcodes values instead of using Tailwind]
<style scoped>
.custom { background: #3B82F6; }
</style>

✅ RIGHT: [uses Tailwind classes from design system]
<div class="text-primary-500 p-5">

✅ RIGHT: [updates design system for new token, then uses it]
"I'll add the new 'accent' color to @cohesive/ui/tailwind.config.js,
then use it via Tailwind class: bg-accent-500"
```

**Red Flags:**
- Writing to `src/` when generating application code
- Using Edit tool on `apps/{app}/generated/` files
- Creating monolithic files (generated.ts, openapi.yaml)
- Not mentioning regeneration when changing functionality
- **Adding inline styles or `<style>` blocks to generated components**
- **Hardcoding colors, spacing, or typography values**
- **Creating custom CSS instead of using Tailwind classes**

---

### Meta-Rule

**When in doubt:**
1. Read the "Principles" section (bottom of this doc)
2. Check the decision trees above
3. Ask user rather than assume
4. Err on the side of more governance, not less

**When generating code:**
1. Verify you're writing to `apps/{app}/generated/`
2. Ensure you're using `generateFiles()`, not `generate()`
3. Confirm one file per entity
4. **Check design system for existing tokens before creating new styles**

**When generating UI components:**
1. Review `packages/@cohesive/ui/README.md` for available Tailwind classes
2. Use design system tokens (bg-primary-500, text-lg, p-4, etc.)
3. Never add inline styles or custom CSS to generated components
4. For new tokens, update `@cohesive/ui` first, then use them

**When user requests changes to generated code:**
1. Check if it's an explicit edit request ("edit this specific file")
2. If not explicit, update manifests and regenerate
3. Explain: "I'll update the manifest and regenerate to preserve single source of truth"

**When user requests style changes:**
1. Check if design system already has the token/class needed
2. If yes, use it via Tailwind class
3. If no, propose updating `@cohesive/ui` first
4. Never add inline styles or hardcode values

---

## Monorepo Structure

Platform uses **npm workspaces**:
- **Platform code:** `src/` (core, generation, infrastructure)
- **Shared packages:** `packages/@cohesive/{db,types,validation,ui,mcp}/`
- **Generated apps:** `apps/{app-name}/`

**Key packages:**
- `@cohesive/db` - Database utilities (connection pooling, migrations)
- `@cohesive/types` - Shared TypeScript types (BaseEntity, errors, pagination)
- `@cohesive/validation` - Common Zod schemas
- `@cohesive/ui` - Design system (tokens, component patterns)
- `@cohesive/mcp` - Conversational AI integration

**Import pattern:**
```typescript
import { createPool } from '@cohesive/db';
import type { BaseEntity } from '@cohesive/types';
import { baseEntitySchema } from '@cohesive/validation';
```

**Complete guide:** See [docs/monorepo-guide.md](docs/monorepo-guide.md)

---

## Platform Schema (Shared Entities)

The platform uses **PostgreSQL schemas** for data isolation:

**Schema Structure:**
- `platform` - Shared entities across all apps (users, roles, permissions)
- `{app_name}` - App-specific entities (e.g., `emergency_mgmt`, `brca`, `fema_pa`)
- `public` - Default PostgreSQL schema

**Search Path:** `{app_schema}, platform, public`
- App schemas can reference platform entities
- Platform entities are shared across all apps
- Each database connection sets search_path automatically

**Platform Entities:**
- `platform.users` - Centralized user authentication and audit trails
  - Seeded with system user (`00000000-0000-0000-0000-000000000001`)
  - Seeded with dev user (`00000000-0000-0000-0000-000000000010`)

**Audit Trail Integration:**
- Generated `created_by` and `updated_by` fields reference `platform.users(id)`
- Foreign key constraints ensure referential integrity
- Single source of truth for user identity across all apps

**Why Schema-Based Isolation:**
- Simpler than tenant_id filtering (no middleware enforcement needed)
- Better performance (PostgreSQL-native isolation)
- Clearer separation of concerns (platform vs. app data)
- Enables true parallel testing (schema-per-test)

**Migration:** See [docs/migration-guides/remove-tenant-id.md](docs/migration-guides/remove-tenant-id.md)

---

## Design System (@cohesive/ui)

Centralized design system built on **Tailwind CSS** and **PrimeUI**. All styling must coordinate with this package.

### Import Order

Generated apps import styles in this order:

```typescript
// apps/{app-name}/generated/web/main.ts
import '@cohesive/ui/styles/index.css';                   // 1. Base design system
import '../../custom/styles/overrides.css';               // 2. App-specific overrides
```

### Usage in Generated Components

**✅ CORRECT - Use Tailwind classes:**
```vue
<template>
  <div class="bg-white rounded-lg shadow-sm p-6">
    <h2 class="text-xl font-semibold text-gray-900 mb-4">
      {{ title }}
    </h2>
    <button class="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded">
      Submit
    </button>
  </div>
</template>
```

**❌ WRONG - Inline styles or custom CSS:**
```vue
<template>
  <!-- ❌ Never use inline styles -->
  <div style="background: white; padding: 24px;">
    <!-- ❌ Never hardcode colors -->
    <h2 style="color: #3B82F6">{{ title }}</h2>
  </div>
</template>

<style scoped>
/* ❌ Never duplicate design system tokens */
.custom-button {
  background: #3B82F6;
  padding: 8px 16px;
}
</style>
```

### Available Tailwind Tokens

**Colors:**
- `bg-primary-{50-900}` - Brand blue scale
- `bg-success-{50-900}` - Green for success states
- `bg-danger-{50-900}` - Red for errors/warnings
- `bg-gray-{50-900}` - Neutral gray scale

**Spacing:**
- `p-{1-12}` / `m-{1-12}` - Padding/margin (4px increments)
- `space-x-{1-12}` / `space-y-{1-12}` - Gap between elements
- `w-{size}` / `h-{size}` - Width/height utilities

**Typography:**
- `text-{xs,sm,base,lg,xl,2xl}` - Font sizes
- `font-{normal,medium,semibold,bold}` - Font weights
- `leading-{tight,normal,relaxed}` - Line heights

### When to Update the Design System

**Update `packages/@cohesive/ui` when:**
- New color palette needed (brand colors, status colors)
- New spacing scale required
- New typography styles needed
- New component patterns emerge

**Use app-specific overrides (`custom/styles/`) when:**
- Single app needs theme variation
- Temporary styling for prototyping
- App-specific brand colors

### Generator Responsibilities

When generating UI components:

1. **Check existing tokens first:** Review `packages/@cohesive/ui/README.md`
2. **Use Tailwind classes:** Never hardcode values
3. **Compose with PrimeUI:** Leverage PrimeVue components styled by design system
4. **No custom CSS:** All styling through Tailwind utilities
5. **Update design system:** If new token needed, update `@cohesive/ui` first

### Design System Coordination

**For Shared Components** (ChatWidget, shared utilities):
- Use CSS custom properties from `@cohesive/ui/styles/base.css`
- Example: `background: var(--color-primary);`
- Ensures components work across all apps with consistent theming

**For Generated UI** (app-specific components):
- Use Tailwind classes configured in `@cohesive/ui/tailwind.config.js`
- Example: `class="bg-primary-500 text-white p-4"`
- Leverages utility-first approach for rapid development

**When to Add New Tokens:**

1. **Shared component needs styling** → Add CSS custom property to `base.css`
2. **Generated UI needs new color/spacing** → Update `tailwind.config.js`
3. **App-specific variation** → Use `apps/{app}/custom/styles/overrides.css`

**Complete reference:** See [packages/@cohesive/ui/README.md](packages/@cohesive/ui/README.md)

---

## MCP Integration (@cohesive/mcp)

Conversational AI integration enables end users to interact with apps using natural language.

**Backend setup:**
```typescript
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';

initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
});

app.use('/api/chat', createChatEndpoint());
```

**Frontend setup:**
```vue
<script setup>
import { ChatWidget } from '@cohesive/mcp/vue';
</script>

<template>
  <div class="chat-widget-container">
    <ChatWidget />
  </div>
</template>

<style scoped>
.chat-widget-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}
</style>
```

**Standard Placement:** ChatWidget appears in bottom-right corner (24px from edges) with responsive margins for tablet (16px) and mobile (12px). The UI generator automatically creates this structure in all generated MainLayout components.

**Complete guide:** See [packages/@cohesive/mcp/README.md](packages/@cohesive/mcp/README.md)

---

## Architecture Layers

**AI Layer (Generates Proposals):**
- Planner: Natural language → AIR (AI Intermediate Representation)
- Implementer: AIR → Manifest (deployable configuration)
- Output is UNTRUSTED DATA — always validated

**Platform Layer (Enforces Rules):**
- Validator: 18 deterministic code checks
- Human Gate: Final approval before execution
- Executor: Deploys approved manifests

**Key Constraint:** No LLM output reaches production without:
1. Passing deterministic validation
2. Human approval

---

## Taxonomy

| Term | Definition |
|------|------------|
| **Pattern** | Pre-approved building block definition |
| **Entity** | Platform-managed data object (table + audit + capabilities) |
| **Capability** | Bindable behavior (audit, assignment, escalation, approval, sla, lifecycle) |
| **Template** | Pre-bundled capability selection |
| **AIR** | AI Intermediate Representation — structured intent |
| **Manifest** | Deployable configuration produced by Implementer |
| **Human Gate** | Approval checkpoint before execution |
| **Intent Fidelity** | Validation that output matches user's explicit request |

Complete taxonomy: [docs/cohesive-taxonomy.md](docs/cohesive-taxonomy.md)

---

## Validator Checks (18 Total)

1. `no_destructive_patterns` — No DROP, DELETE ALL, TRUNCATE
2. `no_privilege_escalation` — Cannot grant permissions AI doesn't have
3. `no_sensitive_data_exposure` — PII fields require encryption flags
4. `required_fields_present` — Manifest is complete
5. `lifecycle_coherence` — State machine is valid
6. `references_exist` — Foreign keys are valid
7. `capabilities_allowed` — Only registered capabilities
8. `entity_name_valid` — Not reserved, follows naming rules
9. `field_names_valid` — Not reserved, follows naming rules
10. `field_types_valid` — Only allowed types
11. `capability_conflicts` — No incompatible combinations
12. `audit_fields_present` — Required governance fields exist
13. `tenant_isolation` — No cross-tenant references
14. `intent_fidelity` — Output matches user's explicit request
15. `manifest_schema` — Valid structure
16. `version_compatibility` — Compatible with platform version
17. `rollback_safe` — Change can be reversed
18. `code_location_separation` — Generated code only in apps/{app}/generated/

---

## Reserved Names

**Entity Names:**
- User, Role, Permission, Session, Token
- Audit, Log, System, Admin, Config, Setting

**Field Names:**
- id, created_at, updated_at, created_by, updated_by
- deleted_at, version

---

## Capability Naming Convention

Capabilities are **NOUNS**, not verbs or adjectives:

| ✓ Correct | ✗ Wrong |
|-----------|---------|
| `audit` | `auditable` |
| `assignment` | `assignable` |
| `escalation` | `escalation_capable` |
| `approval` | `approval_capable` |
| `sla` | `sla_capable` |
| `lifecycle` | `has_lifecycle` |

---

## Principles

1. **Trust is Earned, Not Assumed** — Human approval default ON
2. **Explicit Specification Rule** — User-specified values are sacred
3. **Model-Agnostic Governance** — Rules enforced in code, not prompts
4. **Audit Everything** — Full provenance for CISO-level accountability
5. **Composition Over Inheritance** — Flexible capability binding
6. **No Fabrication** — AI asks when unclear, never invents
7. **Iterate Before Commit** — Draft mode, not auto-submit
8. **Separation of Concerns** — Governance code (src/) and application code (apps/) never mix

---

## When in Doubt

1. **Show draft first** — Don't auto-submit
2. **Ask, don't assume** — Clarify ambiguous requirements
3. **Stop on rejection** — Surface errors, don't hide them
4. **Preserve explicit specs** — Never change what user explicitly stated
5. **Check patterns first** — Use existing patterns when available
6. **Verify code location** — Generated code goes to apps/{app}/generated/, never src/
7. **Regenerate, don't edit** — Update manifests and regenerate generated files
