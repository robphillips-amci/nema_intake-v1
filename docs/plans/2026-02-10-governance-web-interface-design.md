# Governance Web Interface Design

> **Date:** 2026-02-10
> **Status:** Approved Design
> **Purpose:** Replace React-based `src/web/` with Vue 3 governance admin interface
> **Focus:** Top-level governance manifest generation (Layer 4: Cohesive Admin Interface)

---

## Executive Summary

This design document describes the new Vue 3-based governance admin interface that replaces the existing React implementation in `src/web/`. The interface focuses on manifest-first workflows for Cohesive platform administrators, enabling them to create, manage, and approve entity manifests through both AI-assisted and manual approaches.

**Key Design Decisions:**
- **Technology**: Vue 3 + TypeScript + PrimeVue + @cohesive/ui (consistent with generated apps)
- **Primary Focus**: Manifest management with dual creation paths (AI-assisted vs manual)
- **Layout**: Sidebar navigation with dedicated sections for manifests, patterns, and reviews
- **State Management**: Composables + fetch (matches generated app patterns)
- **Validation**: Progressive step-by-step validation aligned with draft mode principles

---

## 1. Architecture & Tech Stack

### Location & Structure

The new Vue-based governance interface replaces `src/web/` entirely. The React app will be deprecated and removed.

### Tech Stack

- **Vue 3** with Composition API (`<script setup>`)
- **TypeScript** for type safety across the application
- **PrimeVue** for UI components (DataTable, Menu, Card, Dialog, Stepper, etc.)
- **@cohesive/ui** design system for consistent styling (Tailwind classes, design tokens)
- **Vue Router** for client-side navigation
- **Vite** for build tooling and dev server

### Directory Structure

```
src/web/
├── index.html                 # Entry HTML
├── package.json               # Dependencies
├── vite.config.ts            # Build configuration
├── tsconfig.json             # TypeScript config
├── src/
│   ├── main.ts               # App initialization
│   ├── App.vue               # Root component with sidebar layout
│   ├── router.ts             # Route definitions
│   ├── views/                # Page components
│   │   ├── Dashboard.vue
│   │   ├── ManifestsView.vue
│   │   ├── PatternLibraryView.vue
│   │   ├── ReviewsView.vue
│   │   ├── ReviewDetailView.vue
│   │   ├── CreateManuallyView.vue
│   │   └── CreateWithAIModal.vue
│   ├── components/           # Reusable components
│   │   ├── ManifestTable.vue
│   │   ├── ValidationStepper.vue
│   │   ├── PatternCard.vue
│   │   ├── PatternNav.vue
│   │   └── PipelineStatusBadge.vue
│   ├── composables/          # State & API logic
│   │   ├── useManifests.ts
│   │   ├── usePatternLibrary.ts
│   │   └── usePipeline.ts
│   ├── types/                # TypeScript interfaces
│   │   ├── manifest.ts
│   │   ├── pattern.ts
│   │   └── pipeline.ts
│   └── styles/
│       └── governance.css    # Governance-specific styles
└── public/                   # Static assets
```

### Routing Structure

```typescript
const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', component: Dashboard },
  { path: '/manifests', component: ManifestsView },
  { path: '/manifests/new', component: CreateManuallyView },
  { path: '/manifests/new/ai', component: CreateWithAIModal },
  { path: '/manifests/:namespace/:entity', component: EditManifest },
  { path: '/patterns', component: PatternLibraryView },
  { path: '/patterns/:category/:name', component: PatternDetailView },
  { path: '/reviews', component: ReviewsView },
  { path: '/reviews/:pipelineId', component: ReviewDetailView },
]
```

---

## 2. Main Layout & Navigation

### App.vue - Root Layout

The root component implements a sidebar layout using PrimeVue's layout components.

**Layout Structure:**

**Left Sidebar** (fixed, 250px width):
- Cohesive logo/branding at top
- Navigation menu items:
  - **Dashboard** (🏠 home icon) - Default landing page
  - **Manifests** (📄 file icon) - Main workspace for manifest management
  - **Pattern Library** (📚 book icon) - Reference documentation
  - **Reviews** (📋 clipboard icon) - Human Gate with pending count badge
  - **Settings** (⚙️ gear icon) - Future: user preferences, system config
- Active route highlighted with primary color
- Collapsible on mobile/tablet viewports

**Main Content Area** (flex-grow):
- `<router-view>` renders current page component
- White background with consistent padding
- Scrollable independently of sidebar
- Max-width constraint for readability on large screens

**Top Bar** (optional, can be added in Phase 2):
- Breadcrumbs showing current location
- User info (name, role) on right side
- Notifications icon (future enhancement)

### Navigation Behavior

- Active route highlighted in sidebar
- Sidebar state persists in localStorage (collapsed/expanded preference)
- Mobile: Sidebar becomes overlay drawer, hamburger menu to toggle
- Deep linking supported for all routes

---

## 3. Dashboard View

### Dashboard.vue - Landing Page

The manifest-centric home screen emphasizes quick access to primary tasks.

**Layout Components:**

**1. Hero Section** (top):
- Large heading: "Governance Platform"
- Subheading: "Manage manifests, patterns, and approvals"
- Two prominent action buttons:
  - **"Create New Manifest"** (primary blue, sparkle icon) → Dropdown menu:
    - "Create with AI" → `/manifests/new/ai`
    - "Create Manually" → `/manifests/new`
  - **"Browse Pattern Library"** (secondary outlined, book icon) → `/patterns`

**2. Alert Card** (conditional, if pending reviews exist):
- Warning/info style banner (PrimeVue Message component)
- Text: "You have {count} manifest(s) awaiting review"
- **"Review Now →"** button navigates to `/reviews`
- Dismissible but persists until reviews are completed

**3. Stats Cards Row** (3 cards, responsive grid):
- **Total Manifests**:
  - Count with file icon
  - Small trend indicator (optional: "+2 this week")
- **Active Namespaces**:
  - Count with folder icon
  - Tooltip showing namespace names on hover
- **Available Patterns**:
  - Count with library icon
  - Breakdown: X capabilities, Y field types

**4. Recent Manifests Section**:
- Heading: "Recently Modified"
- DataTable (compact mode, 10 rows max, no pagination):
  - Columns:
    - **Entity Name** (bold, clickable)
    - **Namespace** (gray text)
    - **Capabilities** (colored badges)
    - **Last Modified** (relative time: "2h ago")
    - **Actions** (icon buttons: View 👁️, Edit ✏️)
  - Row click → navigate to edit view
  - Sorted by modification time (newest first)
- **"View All Manifests →"** link below table → `/manifests`

**5. Quick Links** (optional footer section):
- Common tasks displayed as text links:
  - "View Audit Log" (future)
  - "System Health" (future)
  - "Documentation" → external link

### Data Requirements

- Fetch manifests count
- Fetch namespaces list and count
- Fetch patterns count (from Pattern Library)
- Fetch recent manifests (last 10, sorted by updated_at)
- Fetch pending reviews count

---

## 4. Manifests View

### ManifestsView.vue - Main Workspace

The hybrid namespace selector + DataTable approach for comprehensive manifest browsing and management.

**Layout Components:**

**1. Header Section**:
- Page title: "Manifests"
- Right side action buttons:
  - **"Create with AI"** (primary blue, sparkle icon ✨)
  - **"Create Manually"** (secondary outlined, plus icon ➕)

**2. Filter Bar** (sticky below header):
- **Namespace Dropdown** (left, 200px width):
  - Default: "All Namespaces"
  - Options: List of actual namespaces with entity counts
    - Example: "emergency-mgmt (8)"
  - Single-select, filters table when changed

- **Search Input** (center, flex-grow):
  - Placeholder: "Search by entity name..."
  - Live filtering as user types (debounced 300ms)
  - Clear button (×) appears when text present

- **Capability Filter** (right, 250px width):
  - MultiSelect dropdown (PrimeVue MultiSelect)
  - Options: All available capabilities (audit, assignment, lifecycle, etc.)
  - Shows selected count badge: "3 selected"
  - Filter table to entities with ALL selected capabilities (AND logic)

**3. Manifests DataTable** (PrimeVue DataTable):
- **Columns**:
  - **Entity Name** (sortable, bold text, primary column)
  - **Namespace** (sortable, gray text, hidden if specific namespace selected)
  - **Capabilities** (badges with icons, colored by capability type)
  - **Fields Count** (number, right-aligned)
  - **Last Modified** (sortable, relative time: "2 hours ago")
  - **Actions** (fixed width, icon buttons):
    - View 👁️ (opens detail drawer)
    - Edit ✏️ (navigates to edit view)
    - Duplicate 📋 (copies manifest, opens create flow)
    - Delete 🗑️ (confirmation dialog required)

- **Table Features**:
  - Sortable columns (click header to toggle asc/desc)
  - Row click → navigate to edit view
  - Row hover → highlight with subtle background change
  - Pagination: 20 items per page
  - "Showing X-Y of Z manifests" text
  - Column resizing (optional, Phase 2)
  - Export to CSV (optional, Phase 2)

**4. Empty States**:
- **No manifests exist**:
  - Center-aligned icon + message
  - "No manifests found. Create your first manifest to get started."
  - Large "Create New Manifest" button

- **No results from filters**:
  - "No manifests match your filters"
  - "Try adjusting your search or filters"
  - "Clear Filters" button to reset

### Data Requirements

- Fetch all manifests with metadata
- Support filtering by namespace
- Support searching by entity name (case-insensitive)
- Support filtering by capabilities
- Real-time updates when manifests are created/modified (polling or WebSocket)

---

## 5. Manifest Creation - Dual Entry Points

Two distinct creation flows based on user preference and workflow style.

### Flow A: "Create with AI" (Conversational)

**Route:** `/manifests/new/ai`

**CreateWithAIModal.vue** (full-screen modal or dedicated route):

**Layout:**

**Left Panel - Chat Interface** (40% width):
- Message history with user/assistant bubbles
- User input:
  - Textarea at bottom (auto-expanding)
  - Placeholder: "Describe the entity you want to create..."
  - Example prompts shown initially:
    - "Create an Incident entity with lifecycle and assignment"
    - "Add an approval capability to ResourceRequest"
- Send button (or Enter to send, Shift+Enter for newline)
- Conversation persists during session
- Clear conversation button (starts fresh)

**Right Panel - Draft Preview** (60% width):
- Real-time preview updates as conversation progresses
- Two sections displayed:

  **"What I Heard" (Explicit Specifications Only)**:
  - Highlighted box showing extracted explicit requirements
  - Example:
    ```
    Entity Name: Incident (as specified by you)
    Capabilities: lifecycle, assignment (as specified by you)
    Explicit Fields: title, priority (as specified by you)
    ```
  - Emphasizes these values are sacred and won't be changed

  **"What I Plan" (Complete Proposal)**:
  - Full entity structure with inferred values
  - Expandable JSON view
  - Human-readable summary:
    - Entity details
    - All fields with types, constraints, defaults
    - All capabilities with configurations
    - Validation status (pending until confirmed)

**Bottom Actions Bar** (fixed):
- **"Refine"** (secondary) - Continue conversation to adjust proposal
- **"Switch to Manual"** (tertiary) - Opens manual form with current draft pre-filled
- **"Submit to Pipeline"** (primary, green) - Confirms draft and triggers validation + pipeline
  - Only enabled after user explicitly confirms
  - Opens confirmation dialog: "Submit this proposal to validation pipeline?"

**Workflow:**
1. User describes intent in natural language
2. AI generates AIR proposal showing "what_i_heard" vs "what_i_plan"
3. User reviews proposal in right panel
4. User refines through conversation if needed
5. User confirms: "looks good" or clicks "Submit to Pipeline"
6. System submits to pipeline with full AIR
7. Validation runs (18 checks)
8. If passes: proceeds to Human Gate review
9. If fails: shows errors, allows user to refine

**Draft Mode Enforcement:**
- No auto-submission
- User must explicitly confirm before pipeline submission
- Confirmation token required for API endpoint

### Flow B: "Create Manually" (Form-Based)

**Route:** `/manifests/new`

**CreateManuallyView.vue** - Multi-step wizard using PrimeVue Steps component.

**Stepper UI:**
- Visual progress indicator showing 4 steps
- Can't skip steps forward (must complete current step)
- Can go back to previous steps to edit

**Step 1: Basic Info**

Form fields:
- **Entity Name** (required):
  - Text input
  - Real-time validation:
    - Not empty
    - Alphanumeric + underscores only
    - Must start with letter
    - Not in reserved names list
  - Error message shown below field if invalid
  - Helper text: "Choose a descriptive name like 'Incident' or 'ResourceRequest'"

- **Namespace** (required):
  - Dropdown selector
  - Options: Existing namespaces + "Create New..."
  - If "Create New": inline text input appears
  - Validates namespace format (lowercase, hyphens allowed)

- **Description** (optional):
  - Textarea (3 rows)
  - Placeholder: "Brief description of this entity's purpose..."
  - Character count: 0/500

- **Next Button** (bottom right):
  - Disabled until entity name and namespace are valid
  - Click → proceed to Step 2

**Step 2: Fields**

Dynamic field builder:
- **Add Field Button** (top): "+ Add Field"
- **Field List** (repeatable rows):
  - Each field row contains:
    - **Field Name** (text input):
      - Validates: not reserved, no duplicates, valid format
    - **Field Type** (dropdown):
      - Options: string, number, boolean, date, datetime, choice, reference, currency, file, json
      - Selection changes available options below
    - **Required** (checkbox)
    - **Type-Specific Options** (conditional):
      - If "choice": Multi-input for options (tag input)
      - If "reference": Dropdown to select target entity
      - If "string": Max length input
      - If "number": Min/max inputs
    - **Delete Field** (trash icon button)

- **Field Reordering** (drag handles, optional Phase 2)

- **Validation**:
  - At least one field required (besides audit fields)
  - All field names must be valid
  - No duplicate field names
  - Type-specific constraints validated

- **Navigation Buttons**:
  - Back → Step 1
  - Next → Step 3 (disabled until at least one valid field)

**Step 3: Capabilities**

Capability selection interface:
- **Checkbox List** of available capabilities:
  - Each capability shows:
    - Checkbox
    - Capability name (e.g., "audit")
    - Description (1-2 sentences)
    - Info icon → tooltip with full details
    - Badge showing "Adds X fields"

- **Capabilities**:
  - ☑️ audit (recommended, pre-checked)
  - ☐ assignment
  - ☐ lifecycle
  - ☐ escalation
  - ☐ approval
  - ☐ sla

- **Conflict Validation**:
  - If user selects conflicting capabilities:
    - Checkbox becomes disabled with warning icon
    - Warning message: "⚠️ Cannot combine escalation with approval"
  - Validation prevents selection of incompatible combinations

- **Capability Configuration** (expandable sections):
  - If lifecycle selected: configure states and transitions
  - If SLA selected: configure time thresholds
  - If approval selected: configure approval levels

- **Navigation Buttons**:
  - Back → Step 2
  - Next → Step 4 (always enabled, can proceed with 0 capabilities)

**Step 4: Review & Submit**

Final review before pipeline submission:

**Manifest Preview**:
- **Human-Readable Summary** (top):
  - Entity name, namespace, description
  - Table of fields with types and constraints
  - List of capabilities with configurations

- **JSON Preview** (expandable):
  - Syntax-highlighted, formatted JSON
  - Read-only code block
  - Copy button to copy full manifest

**Validation Summary**:
- PrimeVue Message component showing validation status
- **All 18 Validator Checks** displayed:
  - Expandable panel: "Validation Results (18 checks)"
  - Table format:
    - Check Name | Status | Details
  - Status indicators:
    - ✅ Pass (green checkmark)
    - ❌ Fail (red X, show reason)
    - ⚠️ Warning (yellow, non-blocking)

- **If any checks fail**:
  - Submit button disabled
  - Error messages actionable:
    - "Entity name 'User' is reserved. Try: AppUser, SystemUser"
    - "Field name 'id' is reserved and will be auto-generated"
  - Click error to jump back to relevant step

**Action Buttons** (bottom):
- **Back** → Step 3 (to make final adjustments)
- **Save as Draft** (optional, Phase 2) → Save to localStorage
- **Submit to Pipeline** (primary, green):
  - Only enabled if all validations pass
  - Opens confirmation dialog:
    - "Submit manifest to validation pipeline?"
    - Preview of what will happen next
    - "Cancel" / "Confirm" buttons
  - On confirm: POST to API, navigate to review queue

**After Submission**:
- Success toast: "Manifest submitted to pipeline"
- Auto-navigate to `/reviews` to see pending review
- Or navigate to `/manifests` to see all manifests

---

## 6. Pattern Library View

### PatternLibraryView.vue - Documentation-Style Reference

The "Bible" for understanding available patterns, capabilities, field types, and constraints.

**Layout Structure:**

**Left Sidebar** (200px, fixed, scrollable):

**Search Input** (top, sticky):
- Placeholder: "Search patterns..."
- Filters navigation tree as user types
- Clear button (×) when text present
- Keyboard shortcut: Cmd/Ctrl+K to focus

**Navigation Tree**:
- Collapsible sections with icons:

  **📦 Capabilities** (expanded by default):
  - audit
  - assignment
  - lifecycle
  - escalation
  - approval
  - sla

  **🔤 Field Types**:
  - string
  - number
  - boolean
  - date / datetime
  - choice
  - reference
  - currency
  - file
  - json

  **📋 Templates** (future enhancement):
  - Standard Entity
  - Document Entity
  - Workflow Entity

  **⚠️ Constraints & Rules**:
  - Reserved Names
  - Capability Conflicts
  - Naming Conventions
  - Validation Rules

- Active item highlighted with primary color
- Click item → loads detail page in main area
- Expand/collapse icons for sections

**Main Content Area** (documentation pages):

For each pattern, structured documentation:

**Header**:
- Pattern name (large heading)
- Category badge (Capability / Field Type / Constraint)
- "Last updated" timestamp (optional)

**Description Section**:
- What it does (2-3 sentences)
- When to use it
- When NOT to use it (anti-patterns)

**Parameters Section** (if applicable):
- Table format:
  - Parameter Name | Type | Required | Default | Description
- Example: lifecycle capability has `states` array parameter

**Examples Section**:
- Code snippets showing manifest usage
- Syntax-highlighted JSON
- Multiple examples for different scenarios
- "Copy" button for each example

**Fields Added Section** (for capabilities):
- Table of fields automatically added:
  - Field Name | Type | Description
- Example: audit adds created_at, created_by, updated_at, updated_by

**Constraints Section**:
- Rules and limitations
- Conflicts with other patterns
- Validation requirements

**Usage Section**:
- "Used in X manifests" count
- List of entities currently using this pattern (clickable links)

**Actions**:
- **"Use in Manifest"** button (top-right, sticky):
  - Opens create flow (modal choice: AI or Manual)
  - Pre-selects this pattern in the form
  - Smart: if on capability page, pre-checks that capability

**Example Documentation Pages:**

**Capability: `audit`**
```
# Audit Capability

Category: Capability

## Description
Automatically tracks all create, update, and delete operations with full provenance.
Records who made changes, when they occurred, and what was modified.

## When to Use
- Any entity that requires change tracking for compliance
- Entities involved in regulatory reporting
- Critical business data that needs audit trails

## When NOT to Use
- High-frequency temporary data (logs, metrics)
- Data that doesn't need change attribution

## Fields Added
| Field        | Type     | Description                          |
|--------------|----------|--------------------------------------|
| created_at   | datetime | Timestamp when record was created    |
| created_by   | string   | User ID who created the record       |
| updated_at   | datetime | Timestamp of last update             |
| updated_by   | string   | User ID who last updated the record  |

## Examples
```json
{
  "entity": {
    "name": "Incident",
    "capabilities": ["audit"]
  }
}
```

## Constraints
- Compatible with: all capabilities
- Adds 4 fields to entity schema
- Fields are automatically populated, cannot be manually set

## Usage
Used in 8 manifests: Incident, Resource, Document, ...
```

**Field Type: `choice`**
```
# Choice Field Type

Category: Field Type

## Description
Dropdown or radio selection from a predefined list of options. Ensures data consistency
by restricting input to valid values.

## When to Use
- Status fields (open, in_progress, closed)
- Priority levels (low, medium, high, critical)
- Categories with fixed options
- Any field needing controlled vocabulary

## When NOT to Use
- Large option lists (>20 items) - consider reference field instead
- Options that change frequently - use reference to separate entity

## Parameters
| Parameter    | Type     | Required | Default | Description                |
|--------------|----------|----------|---------|----------------------------|
| options      | string[] | Yes      | -       | List of valid choices      |
| allow_custom | boolean  | No       | false   | Allow user-entered values  |

## Examples
```json
{
  "name": "status",
  "type": "choice",
  "options": ["open", "in_progress", "resolved", "closed"],
  "required": true
}
```

```json
{
  "name": "priority",
  "type": "choice",
  "options": ["low", "medium", "high", "critical"],
  "required": false,
  "default": "medium"
}
```

## Constraints
- Must provide at least 2 options
- Options must be unique within field
- Options should be lowercase with underscores
- Generated UI: dropdown if >4 options, radio buttons if ≤4

## Usage
Used in 12 fields across 8 manifests
```

### Data Requirements

- Static pattern data (could be JSON file or API endpoint)
- Usage statistics (count of manifests using each pattern)
- Entity references (which entities use each pattern)

---

## 7. Reviews & Human Gate

Two-part review system: Queue listing + Detail page for thorough review.

### Part 1: ReviewsView.vue - Review Queue

**Route:** `/reviews`

**Layout:**

**Page Header**:
- Title: "Pending Reviews"
- Badge with count: e.g., "3 pending"
- Refresh button (↻) to reload queue

**DataTable** showing pipeline runs awaiting approval:

**Columns**:
- **Entity Name** (extracted from AIR proposal)
- **Operation** (badge: Create / Update / Delete)
- **Requested By** (user name with avatar icon)
- **Submitted** (relative time: "5 minutes ago")
- **Status** (badge: "Awaiting Review" in warning colors)
- **Actions**: "Review" button (chevron →)

**Table Features**:
- Sortable by submission time (default: newest first)
- Filter dropdown by operation type
- Row click → navigate to detail page
- Row hover highlights

**Empty State** (no pending reviews):
- Success icon (✓) with green color
- Message: "All caught up! No reviews pending."
- Subtext: "Approved pipelines will appear here for review"

**Sidebar Stats** (optional):
- "Reviews Today": count
- "Avg Review Time": duration
- "Approval Rate": percentage

### Part 2: ReviewDetailView.vue - Full-Page Review Experience

**Route:** `/reviews/:pipelineId`

**Layout:**
Full-page view optimized for focused review without distractions.

**Sticky Header Bar**:
- **Back Button** (←) → returns to `/reviews` queue
- Pipeline ID (monospace font)
- Submission timestamp
- Status indicator badge

**Main Content** (vertical scroll, sectioned):

**Section 1: Original Request**
- Card component with distinct styling
- Heading: "Original Request"
- Verbatim user input displayed in quoted block
- Metadata: "Requested by {user name} on {date time}"
- Purpose: Show exactly what user asked for (intent fidelity)

**Section 2: What AI Heard (Explicit Specifications)**
- Highlighted card with distinct border (e.g., blue left border)
- Heading: "What AI Heard (Explicit Specifications)"
- Formatted list showing extracted explicit requirements:
  ```
  Entity Name: "Incident" (as specified by user)
  Explicit Fields:
    - title (as specified)
    - priority (as specified)
  Explicit Capabilities:
    - lifecycle (as specified)
    - assignment (as specified)
  ```
- Emphasis: These values are sacred and preserved exactly
- Purpose: Verify intent fidelity before approval

**Section 3: What AI Plans (Complete Proposal)**
- Card component
- Heading: "What AI Plans (Complete Proposal)"
- Full AIR structure displayed
- Two view modes (tabs):
  - **Human-Readable**: Formatted summary with sections
  - **JSON**: Syntax-highlighted, formatted JSON (collapsible)
- Shows inferred values clearly labeled:
  - "title field type: string (inferred)"
  - "required: true (inferred)"
- If modifying existing manifest:
  - Side-by-side diff view (old vs new)
  - Additions highlighted in green
  - Deletions highlighted in red

**Section 4: Validation Results**
- Card with status color (green border if all pass, red if any fail)
- Heading: "Validation Results"
- Subheading: "All 18 governance checks"
- Table format:
  - Check Name | Status | Details
  - Status column shows:
    - ✅ Pass (green checkmark)
    - ❌ Fail (red X)
    - ⚠️ Warning (yellow triangle)
- Expandable rows: click to see full validation details
- Failed checks shown prominently:
  - Check name in bold
  - Reason for failure
  - Suggestion to fix (if applicable)
- **Critical**: Cannot approve if any checks fail (hard requirement)

**Section 5: Preview Changes**
- Card component
- Heading: "Preview Changes"
- Shows resulting manifest that will be committed
- Display:
  - File path that will be written: `manifests/{namespace}/{entity}.json`
  - Syntax-highlighted JSON preview
  - Line numbers
  - Copy button to copy manifest
- If update operation:
  - Git-style diff showing changes
  - File before/after

**Section 6: Impact Analysis** (optional, Phase 2)
- Shows downstream effects:
  - Code generation triggered: list of files that will be generated
  - Database migrations: DDL preview
  - Affected applications: which apps use this namespace

**Sticky Action Panel** (fixed bottom bar):
- **Approve Button** (green, prominent, left side):
  - Icon: ✓ checkmark
  - Text: "Approve & Execute"
  - Click → confirmation dialog:
    - Title: "Approve Pipeline?"
    - Message: "This will commit the manifest to git and trigger code generation. This action cannot be undone."
    - Cancel / Confirm buttons
  - On confirm:
    - POST to `/api/pipeline/:id/approve`
    - Shows loading state
    - On success:
      - Toast: "Pipeline approved. Manifest committed."
      - Navigate back to `/reviews`
    - On error:
      - Toast: "Approval failed: {error message}"

- **Reject Button** (red, outlined, center):
  - Icon: ✕ X
  - Text: "Reject"
  - Click → opens modal dialog:
    - Title: "Reject Pipeline"
    - Required textarea: "Reason for rejection" (must provide explanation)
    - Character count: 0/500
    - Cancel / Reject buttons
  - On confirm:
    - POST to `/api/pipeline/:id/reject` with reason
    - Shows loading state
    - On success:
      - Toast: "Pipeline rejected. Requester will be notified."
      - Navigate back to `/reviews`

- **Request Changes** (tertiary, right side):
  - Icon: ↻ refresh
  - Text: "Request Changes"
  - Similar to reject but signals iteration needed rather than outright rejection
  - Opens dialog for explanation
  - Sends notification to requester with feedback

**Keyboard Shortcuts** (power user feature):
- `A` → Approve (opens confirmation)
- `R` → Reject (opens dialog)
- `Esc` → Back to queue
- `↑`/`↓` → Navigate between sections

### Data Requirements

- Fetch pipeline details by ID
- Include full AIR proposal
- Include validation results (all 18 checks)
- Include user/requester information
- Support approval action (POST endpoint)
- Support rejection action (POST endpoint with reason)
- Real-time updates (polling or WebSocket) for pipeline status changes

---

## 8. Composables & API Integration

Composables handle data fetching, state management, and business logic using Vue 3 Composition API patterns.

### useManifests.ts

```typescript
import { ref, computed } from 'vue'

export interface Manifest {
  id: string
  entity: {
    name: string
    namespace: string
    description?: string
    fields: Field[]
    capabilities: string[]
  }
  created_at: string
  updated_at: string
  created_by: string
}

export interface Field {
  name: string
  type: string
  required: boolean
  // ... other field properties
}

export function useManifests() {
  const manifests = ref<Manifest[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedNamespace = ref<string>('all')

  const filteredManifests = computed(() => {
    if (selectedNamespace.value === 'all') {
      return manifests.value
    }
    return manifests.value.filter(
      m => m.entity.namespace === selectedNamespace.value
    )
  })

  const namespaces = computed(() => {
    const unique = [...new Set(manifests.value.map(m => m.entity.namespace))]
    return unique.sort()
  })

  async function fetchManifests(namespace?: string) {
    loading.value = true
    error.value = null
    try {
      const url = namespace
        ? `/api/manifests?namespace=${namespace}`
        : '/api/manifests'
      const response = await fetch(url, {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      manifests.value = data.data || []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load manifests'
      console.error('Fetch manifests error:', e)
    } finally {
      loading.value = false
    }
  }

  async function getManifest(namespace: string, entity: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(
        `/api/manifests/${namespace}/${entity}`,
        { headers: getAuthHeaders() }
      )
      const data = await response.json()
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load manifest'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createManifest(manifest: Partial<Manifest>) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch('/api/manifests', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(manifest)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || 'Failed to create manifest')
      }

      const data = await response.json()
      await fetchManifests() // Refresh list
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create manifest'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateManifest(
    namespace: string,
    entity: string,
    updates: Partial<Manifest>
  ) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(
        `/api/manifests/${namespace}/${entity}`,
        {
          method: 'PUT',
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updates)
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update manifest')
      }

      const data = await response.json()
      await fetchManifests() // Refresh list
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update manifest'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteManifest(namespace: string, entity: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(
        `/api/manifests/${namespace}/${entity}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete manifest')
      }

      await fetchManifests() // Refresh list
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete manifest'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    manifests,
    filteredManifests,
    namespaces,
    loading,
    error,
    selectedNamespace,
    fetchManifests,
    getManifest,
    createManifest,
    updateManifest,
    deleteManifest
  }
}

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin',
    'x-user-email': localStorage.getItem('user_email') || 'admin@cohesive.local',
    'x-user-name': localStorage.getItem('user_name') || 'Platform Admin',
    'x-user-roles': 'platform_admin'
  }
}
```

### usePatternLibrary.ts

```typescript
import { ref, computed } from 'vue'

export interface Pattern {
  name: string
  type: 'capability' | 'field_type' | 'constraint'
  category: string
  description: string
  parameters?: PatternParameter[]
  examples?: string[]
  constraints?: string[]
  fields_added?: FieldInfo[]
  usage_count?: number
}

export interface PatternParameter {
  name: string
  type: string
  required: boolean
  default?: any
  description: string
}

export interface FieldInfo {
  name: string
  type: string
  description: string
}

export function usePatternLibrary() {
  const patterns = ref<Pattern[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')

  const capabilities = computed(() =>
    patterns.value.filter(p => p.type === 'capability')
  )

  const fieldTypes = computed(() =>
    patterns.value.filter(p => p.type === 'field_type')
  )

  const constraints = computed(() =>
    patterns.value.filter(p => p.type === 'constraint')
  )

  const filteredPatterns = computed(() => {
    if (!searchQuery.value) return patterns.value

    const query = searchQuery.value.toLowerCase()
    return patterns.value.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    )
  })

  async function fetchPatterns() {
    loading.value = true
    error.value = null
    try {
      const response = await fetch('/api/patterns', {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch patterns')
      }

      const data = await response.json()
      patterns.value = data.data || []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load patterns'
      console.error('Fetch patterns error:', e)
    } finally {
      loading.value = false
    }
  }

  function getPatternByName(name: string): Pattern | undefined {
    return patterns.value.find(p => p.name === name)
  }

  function getPatternsByType(type: Pattern['type']): Pattern[] {
    return patterns.value.filter(p => p.type === type)
  }

  return {
    patterns,
    capabilities,
    fieldTypes,
    constraints,
    filteredPatterns,
    loading,
    error,
    searchQuery,
    fetchPatterns,
    getPatternByName,
    getPatternsByType
  }
}

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin'
  }
}
```

### usePipeline.ts

```typescript
import { ref, computed } from 'vue'

export interface Pipeline {
  id: string
  stage: 'planning' | 'validation' | 'review' | 'execution' | 'complete' | 'rejected'
  userRequest: string
  requestedBy: string
  startedAt: string
  completedAt?: string
  air?: {
    what_i_heard: {
      entity_name?: string
      explicit_capabilities?: string[]
      explicit_fields?: Array<{ name: string }>
    }
    what_i_plan: {
      entity: {
        name: string
        namespace: string
        fields: any[]
        capabilities: any[]
      }
    }
  }
  validationResults?: ValidationResult[]
  manifest?: any
  error?: string
}

export interface ValidationResult {
  check: string
  status: 'pass' | 'fail' | 'warning'
  message?: string
  details?: string
}

export function usePipeline() {
  const pipelines = ref<Pipeline[]>([])
  const pendingReviews = ref<Pipeline[]>([])
  const currentPipeline = ref<Pipeline | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const pendingCount = computed(() => pendingReviews.value.length)

  async function fetchPipelines(stage?: string) {
    loading.value = true
    error.value = null
    try {
      const url = stage
        ? `/api/pipeline?stage=${stage}`
        : '/api/pipeline'
      const response = await fetch(url, {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch pipelines')
      }

      const data = await response.json()

      if (stage === 'review') {
        pendingReviews.value = data.data || []
      } else {
        pipelines.value = data.data || []
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load pipelines'
      console.error('Fetch pipelines error:', e)
    } finally {
      loading.value = false
    }
  }

  async function fetchPendingReviews() {
    return fetchPipelines('review')
  }

  async function getPipelineDetail(id: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`/api/pipeline/${id}`, {
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch pipeline details')
      }

      const data = await response.json()
      currentPipeline.value = data.data
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load pipeline'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function approvePipeline(id: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`/api/pipeline/${id}/approve`, {
        method: 'POST',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || 'Failed to approve pipeline')
      }

      const data = await response.json()
      await fetchPendingReviews() // Refresh pending reviews
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to approve pipeline'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function rejectPipeline(id: string, reason: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`/api/pipeline/${id}/reject`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason })
      })

      if (!response.ok) {
        throw new Error('Failed to reject pipeline')
      }

      const data = await response.json()
      await fetchPendingReviews() // Refresh pending reviews
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to reject pipeline'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function requestChanges(id: string, feedback: string) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`/api/pipeline/${id}/request-changes`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ feedback })
      })

      if (!response.ok) {
        throw new Error('Failed to request changes')
      }

      const data = await response.json()
      await fetchPendingReviews()
      return data.data
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to request changes'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    pipelines,
    pendingReviews,
    currentPipeline,
    pendingCount,
    loading,
    error,
    fetchPipelines,
    fetchPendingReviews,
    getPipelineDetail,
    approvePipeline,
    rejectPipeline,
    requestChanges
  }
}

function getAuthHeaders() {
  return {
    'x-tenant-id': 'governance',
    'x-user-id': localStorage.getItem('user_id') || 'admin',
    'x-user-email': localStorage.getItem('user_email') || 'admin@cohesive.local',
    'x-user-name': localStorage.getItem('user_name') || 'Platform Admin',
    'x-user-roles': 'platform_admin'
  }
}
```

### API Endpoints Expected

**Manifests:**
- `GET /api/manifests` - List all manifests
- `GET /api/manifests?namespace=X` - Filter by namespace
- `GET /api/manifests/:namespace/:entity` - Get specific manifest
- `POST /api/manifests` - Create new (submits to pipeline)
- `PUT /api/manifests/:namespace/:entity` - Update existing (submits to pipeline)
- `DELETE /api/manifests/:namespace/:entity` - Delete manifest

**Pattern Library:**
- `GET /api/patterns` - Get all patterns (capabilities, field types, constraints)
- `GET /api/patterns/:name` - Get specific pattern details

**Pipeline:**
- `GET /api/pipeline` - List all pipeline runs
- `GET /api/pipeline?stage=review` - Filter by stage (pending reviews)
- `GET /api/pipeline/:id` - Get pipeline details (full AIR, validation, manifest)
- `POST /api/pipeline/:id/approve` - Approve pipeline (commits manifest)
- `POST /api/pipeline/:id/reject` - Reject pipeline (with reason)
- `POST /api/pipeline/:id/request-changes` - Request changes (with feedback)

**Agent/Chat** (for AI-assisted creation):
- `POST /api/agent/chat` - Send message, get AI response with AIR draft
- `POST /api/agent/submit` - Submit confirmed draft to pipeline

---

## 9. Error Handling & Validation Feedback

Multi-layered validation provides immediate feedback and prevents errors at multiple checkpoints.

### Client-Side Validation (Progressive)

**Step 1: Basic Info**

Entity name validation:
- Pattern: `/^[A-Z][a-zA-Z0-9_]*$/` (PascalCase, alphanumeric + underscores)
- Reserved names check: User, Role, Permission, Session, Token, Audit, Log, System, Admin, Config, Setting
- Real-time validation on input change (debounced 300ms)
- Error display:
  - Red border on input field
  - Error message below: "Entity name 'User' is reserved. Try: AppUser, SystemUser, UserAccount"
  - Helper icon with tooltip explaining naming rules
- Next button disabled until valid

Namespace validation:
- Pattern: `/^[a-z][a-z0-9-]*$/` (lowercase, hyphens allowed)
- Must not conflict with platform namespaces (cohesive, system)
- Error display similar to entity name

**Step 2: Fields**

Field name validation:
- Pattern: `/^[a-z][a-z0-9_]*$/` (snake_case)
- Reserved names: id, created_at, updated_at, created_by, updated_by, deleted_at, tenant_id, version
- Duplicate check within entity
- Error display:
  - Red border on field name input
  - Inline error: "Field name 'id' is reserved and auto-generated"
  - Can't proceed if any field has errors

Field type-specific validation:
- Choice type: Requires at least 2 options
  - Error: "Choice field must have at least 2 options"
- Reference type: Requires target entity selection
  - Error: "Reference field must specify target entity"
- String type with max_length: Must be positive integer
  - Error: "Max length must be greater than 0"

Validation feedback:
- PrimeVue InlineMessage component for field-level errors
- Summary message at step bottom if errors exist
- "Fix X error(s) to continue" with count

**Step 3: Capabilities**

Capability conflict validation:
- Conflict matrix checked on selection:
  - Example conflicts (hypothetical):
    - approval + escalation (mutually exclusive workflows)
    - manual_assignment + auto_assignment
- Visual feedback:
  - Attempted checkbox becomes disabled
  - Warning icon appears
  - Tooltip: "Cannot combine escalation with approval. These capabilities use conflicting workflow models."
- Previous selection maintained, new selection prevented

Capability configuration validation:
- If lifecycle selected: Must define at least 2 states
  - Error: "Lifecycle requires at least 2 states"
- If SLA selected: Time thresholds must be positive
  - Error: "SLA thresholds must be greater than 0"

**Step 4: Review & Validation Summary**

Full validation before submission:
- Display all 18 validator checks in expandable panel
- PrimeVue Accordion component: "Validation Results (18 checks)"
- Each check shows:
  - Check icon (✅/❌/⚠️)
  - Check name (bold)
  - Status badge (Pass/Fail/Warning)
  - Details (collapsible)

Validator checks displayed:
1. ✅ `no_destructive_patterns` - No DROP, DELETE ALL, TRUNCATE
2. ✅ `no_privilege_escalation` - Cannot grant permissions AI doesn't have
3. ✅ `no_sensitive_data_exposure` - PII fields require encryption flags
4. ✅ `required_fields_present` - Manifest is complete
5. ✅ `lifecycle_coherence` - State machine is valid
6. ✅ `references_exist` - Foreign keys are valid
7. ✅ `capabilities_allowed` - Only registered capabilities
8. ❌ `entity_name_valid` - Entity name follows rules
9. ✅ `field_names_valid` - Field names follow rules
10. ✅ `field_types_valid` - Only allowed field types
11. ✅ `capability_conflicts` - No incompatible combinations
12. ✅ `audit_fields_present` - Required governance fields exist
13. ✅ `tenant_isolation` - No cross-tenant references
14. ✅ `intent_fidelity` - Output matches user's explicit request
15. ✅ `manifest_schema` - Valid structure
16. ✅ `version_compatibility` - Compatible with platform version
17. ✅ `rollback_safe` - Change can be reversed
18. ✅ `code_location_separation` - Generated code location valid

Failed check example display:
```
❌ entity_name_valid
Status: Failed
Details: Entity name 'user' is reserved. Reserved names include: User, Role,
Permission, Session, Token, Audit, Log, System, Admin, Config, Setting.
Suggestion: Try 'AppUser', 'SystemUser', or 'UserAccount' instead.
[Jump to Step 1] button
```

Submit button state:
- Disabled if ANY checks fail (hard requirement)
- Enabled only when all checks pass
- Shows count: "All 18 checks passed ✓"

### Server-Side Validation (Pipeline Response)

After pipeline submission, server performs full validation.

**If validation fails:**
- Modal dialog appears (PrimeVue Dialog)
- Title: "Validation Failed"
- Content:
  - "The manifest did not pass server-side validation."
  - List of failed checks with full details
  - Actionable suggestions for each error
- Actions:
  - **"Fix and Resubmit"** (primary) - Returns to form with data preserved in state
  - **"Cancel"** (secondary) - Abandons submission, returns to manifests list

**If validation passes but approval required:**
- Success toast notification: "Manifest submitted to pipeline for review"
- Auto-navigate to `/reviews` to show pending review
- Highlight the newly submitted pipeline in queue

**If auto-approved (future enhancement):**
- Success toast: "Manifest approved and committed"
- Navigate to `/manifests`
- Highlight newly created manifest in table
- Confetti animation (optional celebration)

### General Error Handling

**Network Errors:**
- PrimeVue Toast notification (top-right position)
- Error toast with retry action
- Message: "Failed to connect to server. [Retry]"
- Auto-dismisses after 5 seconds unless user interacts
- Composable tracks error state for component-level handling

**Permission Errors (403):**
- Full-page error view
- Heading: "Access Denied"
- Message: "You don't have permission to access this resource."
- Subtext: "Required role: platform_admin. Your role: {user_role}"
- Action: "Go to Dashboard" button
- Contact support link

**Not Found Errors (404):**
- Inline error state (for dynamic routes like `/reviews/:id`)
- Message: "Pipeline not found or no longer available"
- Action: "Back to Reviews" button

**Validation Errors (400):**
- Parse error response from server
- Display specific field errors if available
- Fallback to generic message if no details
- Example server error format expected:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Manifest validation failed",
      "details": [
        {
          "field": "entity.name",
          "message": "Entity name is reserved",
          "suggestion": "Try: AppUser"
        }
      ]
    }
  }
  ```

**Loading States:**
- Skeleton loaders for data tables (PrimeVue Skeleton)
- Spinner overlays for form submissions
- Disabled buttons during async operations
- Progress indicators for multi-step operations

**Timeout Handling:**
- API calls timeout after 30 seconds
- Show timeout-specific error message
- "This is taking longer than expected. [Retry]"
- Option to continue waiting (future enhancement)

### Validation Feedback Best Practices

**Principles:**
1. **Fail fast**: Show errors as soon as detected (client-side)
2. **Be specific**: Explain what's wrong and how to fix it
3. **Be actionable**: Provide suggestions, not just error codes
4. **Be consistent**: Same error style throughout app
5. **Be forgiving**: Allow users to fix errors without losing work

**Error Message Patterns:**
- ❌ Bad: "Invalid input"
- ✅ Good: "Entity name must start with a capital letter and contain only letters, numbers, and underscores"

- ❌ Bad: "Error 1042"
- ✅ Good: "Entity name 'User' is reserved. Try: AppUser, SystemUser"

- ❌ Bad: "Validation failed"
- ✅ Good: "3 validation checks failed. Fix these issues to continue: [list of issues with links]"

---

## 10. Styling & Design System Integration

Leveraging `@cohesive/ui` design system for visual consistency with generated applications.

### Import Structure

**main.ts:**
```typescript
import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import App from './App.vue'
import router from './router'

// Design system (MUST be first)
import '@cohesive/ui/styles/index.css'

// Governance-specific overrides
import './styles/governance.css'

// PrimeVue icons
import 'primeicons/primeicons.css'

const app = createApp(App)
app.use(PrimeVue, {
  ripple: true,
  inputStyle: 'outlined'
})
app.use(router)
app.mount('#app')
```

### Using Design System Tokens

All components use Tailwind utility classes from `@cohesive/ui`:

**Layout & Spacing:**
```vue
<template>
  <!-- Container with consistent padding -->
  <div class="max-w-7xl mx-auto px-6 py-8">

    <!-- Card component -->
    <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">

      <!-- Spacing between elements -->
      <div class="space-y-4">
        <!-- Content -->
      </div>
    </div>
  </div>
</template>
```

**Typography:**
```vue
<template>
  <!-- Page heading -->
  <h1 class="text-3xl font-bold text-gray-900 mb-6">
    Manifests
  </h1>

  <!-- Section heading -->
  <h2 class="text-2xl font-semibold text-gray-900 mb-4">
    Recent Activity
  </h2>

  <!-- Body text -->
  <p class="text-base text-gray-700 leading-relaxed">
    Description text goes here.
  </p>

  <!-- Small text -->
  <span class="text-sm text-gray-500">
    Last modified 2 hours ago
  </span>
</template>
```

**Colors:**
```vue
<template>
  <!-- Primary action button -->
  <button class="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium transition">
    Create New Manifest
  </button>

  <!-- Secondary button -->
  <button class="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-md">
    Cancel
  </button>

  <!-- Danger button -->
  <button class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md">
    Delete
  </button>

  <!-- Status badges -->
  <span class="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">
    Active
  </span>

  <span class="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-sm font-medium">
    Pending
  </span>

  <span class="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm font-medium">
    audit
  </span>
</template>
```

**Interactive States:**
```vue
<template>
  <!-- Hover effects -->
  <div class="hover:shadow-md transition-shadow cursor-pointer">
    <!-- Card content -->
  </div>

  <!-- Focus states -->
  <input class="focus:ring-2 focus:ring-primary-500 focus:border-primary-500" />

  <!-- Active/selected state -->
  <div class="bg-primary-50 border-l-4 border-primary-500">
    <!-- Selected item -->
  </div>
</template>
```

### Governance-Specific Styles

**governance.css** for patterns not covered by design system:

```css
/* Sidebar navigation active state */
.nav-sidebar .nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: var(--color-gray-700);
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.15s;
}

.nav-sidebar .nav-item:hover {
  background: var(--color-gray-100);
}

.nav-sidebar .nav-item.active {
  background: var(--color-primary-50);
  color: var(--color-primary-700);
  font-weight: 600;
  border-left: 3px solid var(--color-primary-500);
}

.nav-sidebar .nav-item .badge {
  margin-left: auto;
  background: var(--color-red-500);
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
}

/* Pipeline status badges */
.pipeline-status {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.pipeline-status.review {
  background: var(--color-warning-100);
  color: var(--color-warning-700);
}

.pipeline-status.complete {
  background: var(--color-success-100);
  color: var(--color-success-700);
}

.pipeline-status.rejected {
  background: var(--color-danger-100);
  color: var(--color-danger-700);
}

/* Validation check results */
.validation-check {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem;
  border-left: 3px solid transparent;
  background: var(--color-gray-50);
  border-radius: 0.375rem;
  margin-bottom: 0.5rem;
}

.validation-check.passed {
  border-color: var(--color-success-500);
  background: var(--color-success-50);
}

.validation-check.failed {
  border-color: var(--color-danger-500);
  background: var(--color-danger-50);
}

.validation-check.warning {
  border-color: var(--color-warning-500);
  background: var(--color-warning-50);
}

.validation-check .icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
}

.validation-check.passed .icon {
  color: var(--color-success-600);
}

.validation-check.failed .icon {
  color: var(--color-danger-600);
}

.validation-check.warning .icon {
  color: var(--color-warning-600);
}

/* AI draft preview sections */
.draft-preview .what-i-heard {
  border: 2px solid var(--color-blue-500);
  background: var(--color-blue-50);
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.draft-preview .what-i-plan {
  border: 1px solid var(--color-gray-300);
  background: white;
  padding: 1rem;
  border-radius: 0.5rem;
}

/* Stepper progress indicator */
.stepper .step {
  position: relative;
  flex: 1;
  text-align: center;
}

.stepper .step::before {
  content: '';
  position: absolute;
  top: 1.5rem;
  left: 50%;
  right: -50%;
  height: 2px;
  background: var(--color-gray-300);
  z-index: -1;
}

.stepper .step:last-child::before {
  display: none;
}

.stepper .step.completed::before {
  background: var(--color-primary-500);
}

.stepper .step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--color-gray-200);
  color: var(--color-gray-600);
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.stepper .step.active .step-number {
  background: var(--color-primary-500);
  color: white;
}

.stepper .step.completed .step-number {
  background: var(--color-primary-500);
  color: white;
}

.stepper .step.completed .step-number::after {
  content: '✓';
}
```

### PrimeVue Component Styling

**Consistent PrimeVue theming:**

Use PrimeVue's pass-through props for custom styling:

```vue
<template>
  <!-- DataTable with custom styling -->
  <DataTable
    :value="manifests"
    :pt="{
      root: 'border border-gray-200 rounded-lg overflow-hidden',
      header: 'bg-gray-50 border-b border-gray-200 p-4',
      thead: 'bg-gray-100',
      tbody: 'bg-white',
      row: 'hover:bg-gray-50 transition-colors cursor-pointer',
    }"
  >
    <!-- Columns -->
  </DataTable>

  <!-- Dialog with custom styling -->
  <Dialog
    :visible="showDialog"
    :pt="{
      root: 'rounded-lg shadow-xl',
      header: 'bg-white border-b border-gray-200 p-6',
      content: 'p-6',
      footer: 'bg-gray-50 border-t border-gray-200 p-4',
    }"
  >
    <!-- Content -->
  </Dialog>

  <!-- Button with severity -->
  <Button
    label="Create"
    severity="primary"
    :pt="{
      root: 'bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium'
    }"
  />
</template>
```

### Style Guidelines

**DO:**
- ✅ Use Tailwind utility classes from `@cohesive/ui`
- ✅ Use CSS custom properties from design system
- ✅ Follow spacing scale (p-4, p-6, p-8, etc.)
- ✅ Use semantic color names (primary, success, danger)
- ✅ Maintain consistent border radius (rounded-md, rounded-lg)
- ✅ Use transition classes for smooth interactions

**DON'T:**
- ❌ Write inline styles (`style="color: blue"`)
- ❌ Create custom CSS classes for colors/spacing
- ❌ Hardcode pixel values
- ❌ Use arbitrary Tailwind values (`p-[17px]`)
- ❌ Override design system tokens without good reason
- ❌ Mix different design systems (Bootstrap, Material, etc.)

---

## 11. Testing & Implementation Strategy

### Testing Approach

**Unit Tests (Vitest)**

Composables testing:
```typescript
// useManifests.spec.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useManifests } from '@/composables/useManifests'

describe('useManifests', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('should fetch manifests successfully', async () => {
    const mockData = {
      data: [
        { id: '1', entity: { name: 'Incident', namespace: 'emergency-mgmt' } }
      ]
    }

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    })

    const { manifests, fetchManifests, loading } = useManifests()

    expect(loading.value).toBe(false)
    await fetchManifests()
    expect(loading.value).toBe(false)
    expect(manifests.value).toEqual(mockData.data)
  })

  it('should handle fetch errors', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'))

    const { error, fetchManifests } = useManifests()

    await fetchManifests()
    expect(error.value).toBe('Network error')
  })

  it('should filter manifests by namespace', async () => {
    const { filteredManifests, selectedNamespace, manifests } = useManifests()

    manifests.value = [
      { entity: { namespace: 'app1' } },
      { entity: { namespace: 'app2' } },
      { entity: { namespace: 'app1' } }
    ]

    selectedNamespace.value = 'app1'
    expect(filteredManifests.value).toHaveLength(2)
  })
})
```

Component testing:
```typescript
// ManifestTable.spec.ts
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ManifestTable from '@/components/ManifestTable.vue'

describe('ManifestTable', () => {
  it('should render manifests', () => {
    const wrapper = mount(ManifestTable, {
      props: {
        manifests: [
          {
            id: '1',
            entity: {
              name: 'Incident',
              namespace: 'emergency-mgmt',
              capabilities: ['audit']
            }
          }
        ]
      }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('emergency-mgmt')
  })

  it('should emit event on row click', async () => {
    const wrapper = mount(ManifestTable, {
      props: { manifests: [{ id: '1', entity: { name: 'Test' } }] }
    })

    await wrapper.find('tr').trigger('click')
    expect(wrapper.emitted('row-click')).toBeTruthy()
  })

  it('should show empty state when no manifests', () => {
    const wrapper = mount(ManifestTable, {
      props: { manifests: [] }
    })

    expect(wrapper.text()).toContain('No manifests found')
  })
})
```

Validation testing:
```typescript
// ValidationStepper.spec.ts
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ValidationStepper from '@/components/ValidationStepper.vue'

describe('ValidationStepper', () => {
  it('should prevent advancing with invalid entity name', async () => {
    const wrapper = mount(ValidationStepper)

    const input = wrapper.find('input[name="entityName"]')
    await input.setValue('user') // Reserved name

    const nextButton = wrapper.find('button.next')
    expect(nextButton.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('reserved')
  })

  it('should validate field names', async () => {
    const wrapper = mount(ValidationStepper, {
      data: () => ({ currentStep: 2 })
    })

    const addFieldButton = wrapper.find('button.add-field')
    await addFieldButton.trigger('click')

    const fieldInput = wrapper.find('input[name="fieldName"]')
    await fieldInput.setValue('id') // Reserved

    expect(wrapper.text()).toContain('reserved')
  })

  it('should show all 18 validation checks in final step', async () => {
    const wrapper = mount(ValidationStepper, {
      data: () => ({ currentStep: 4 })
    })

    const checks = wrapper.findAll('.validation-check')
    expect(checks).toHaveLength(18)
  })
})
```

**Integration Tests**

Full workflow testing:
```typescript
// createManifest.integration.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import CreateManuallyView from '@/views/CreateManuallyView.vue'

describe('Create Manifest Workflow', () => {
  let router

  beforeEach(() => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/manifests/new', component: CreateManuallyView }
      ]
    })
  })

  it('should complete full manifest creation', async () => {
    const wrapper = mount(CreateManuallyView, {
      global: { plugins: [router] }
    })

    // Step 1: Basic Info
    await wrapper.find('input[name="entityName"]').setValue('Incident')
    await wrapper.find('select[name="namespace"]').setValue('emergency-mgmt')
    await wrapper.find('button.next').trigger('click')

    // Step 2: Fields
    await wrapper.find('button.add-field').trigger('click')
    await wrapper.find('input[name="fieldName"]').setValue('title')
    await wrapper.find('select[name="fieldType"]').setValue('string')
    await wrapper.find('button.next').trigger('click')

    // Step 3: Capabilities
    await wrapper.find('input[value="audit"]').setChecked(true)
    await wrapper.find('button.next').trigger('click')

    // Step 4: Review & Submit
    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('title')

    const validationResults = wrapper.findAll('.validation-check.passed')
    expect(validationResults.length).toBeGreaterThan(0)

    // Mock API call
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { id: '123' } })
    })

    await wrapper.find('button.submit').trigger('click')
    await wrapper.find('button.confirm').trigger('click') // Confirmation dialog

    // Should navigate to reviews
    expect(router.currentRoute.value.path).toBe('/reviews')
  })
})
```

**E2E Tests (Playwright - Optional)**

Critical path smoke tests:
```typescript
// e2e/manifest-creation.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Governance Interface', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('should create manifest manually', async ({ page }) => {
    // Navigate to create page
    await page.click('text=Create Manually')

    // Fill Step 1
    await page.fill('input[name="entityName"]', 'TestEntity')
    await page.selectOption('select[name="namespace"]', 'test-app')
    await page.click('button:has-text("Next")')

    // Fill Step 2
    await page.click('button:has-text("Add Field")')
    await page.fill('input[name="fieldName"]', 'title')
    await page.selectOption('select[name="fieldType"]', 'string')
    await page.click('button:has-text("Next")')

    // Step 3
    await page.check('input[value="audit"]')
    await page.click('button:has-text("Next")')

    // Step 4 - Submit
    await expect(page.locator('.validation-check.passed')).toHaveCount(18)
    await page.click('button:has-text("Submit to Pipeline")')
    await page.click('button:has-text("Confirm")')

    // Should show success
    await expect(page.locator('.toast-success')).toBeVisible()
  })

  test('should review and approve pipeline', async ({ page }) => {
    // Navigate to reviews
    await page.click('text=Reviews')

    // Click first pending review
    await page.click('.pipeline-item:first-child button:has-text("Review")')

    // Should show full review page
    await expect(page.locator('h2:has-text("Original Request")')).toBeVisible()
    await expect(page.locator('h2:has-text("What AI Heard")')).toBeVisible()

    // Check validation passed
    await expect(page.locator('.validation-check.passed')).toHaveCount(18)

    // Approve
    await page.click('button:has-text("Approve")')
    await page.click('button:has-text("Confirm")')

    // Should navigate back to reviews
    await expect(page).toHaveURL(/\/reviews$/)
    await expect(page.locator('.toast-success')).toBeVisible()
  })
})
```

### Implementation Strategy

**Phase 1: Foundation (Week 1)**

Goals:
- Set up Vue 3 project structure in `src/web/`
- Configure Vite, TypeScript, Vue Router
- Integrate @cohesive/ui design system
- Create basic layout with sidebar navigation

Tasks:
- [ ] Initialize Vite + Vue 3 + TypeScript
- [ ] Install dependencies (PrimeVue, Vue Router, @cohesive/ui)
- [ ] Create `App.vue` with sidebar layout
- [ ] Implement router with placeholder views
- [ ] Set up design system imports and verify Tailwind works
- [ ] Create basic navigation menu (Dashboard, Manifests, Patterns, Reviews)
- [ ] Implement responsive sidebar (collapsible on mobile)

Deliverables:
- Working Vue app with navigation
- All routes accessible (empty views)
- Design system integrated and styled correctly

**Phase 2: Core Views (Week 2)**

Goals:
- Build Dashboard, Manifests, and Pattern Library views
- Implement data fetching composables
- Connect to backend APIs

Tasks:
- [ ] Implement `useManifests()` composable
- [ ] Implement `usePatternLibrary()` composable
- [ ] Build Dashboard.vue (stats cards, recent manifests)
- [ ] Build ManifestsView.vue (namespace selector + DataTable)
- [ ] Build PatternLibraryView.vue (sidebar nav + documentation pages)
- [ ] Create reusable components (ManifestTable, PatternCard)
- [ ] Wire up API calls (mock data if backend not ready)
- [ ] Add loading states and error handling

Deliverables:
- Functional Dashboard with real data
- Manifests list with filtering and sorting
- Pattern Library with browsable documentation

**Phase 3: Creation Flows (Week 3)**

Goals:
- Implement both creation flows (manual + AI-assisted)
- Build multi-step validation stepper
- Integrate with pipeline API

Tasks:
- [ ] Build CreateManuallyView.vue (4-step stepper)
- [ ] Implement progressive validation for each step
- [ ] Build CreateWithAIModal.vue (chat + draft preview)
- [ ] Implement AIR draft display (what_i_heard + what_i_plan)
- [ ] Create ValidationStepper component (18 checks)
- [ ] Wire up manifest submission to pipeline API
- [ ] Add confirmation dialogs
- [ ] Implement success/error feedback

Deliverables:
- Working manual creation flow end-to-end
- Working AI-assisted creation flow end-to-end
- Both flows submit to pipeline successfully

**Phase 4: Review System (Week 4)**

Goals:
- Build pipeline review queue and detail pages
- Implement approval/rejection workflow
- Complete the Human Gate

Tasks:
- [ ] Implement `usePipeline()` composable
- [ ] Build ReviewsView.vue (pending review queue)
- [ ] Build ReviewDetailView.vue (full-page review)
- [ ] Display all review sections (request, AIR, validation, preview)
- [ ] Implement approve action with confirmation
- [ ] Implement reject action with reason modal
- [ ] Add request changes action
- [ ] Wire up WebSocket or polling for real-time updates

Deliverables:
- Functional review queue
- Complete review detail page
- Working approve/reject actions

**Phase 5: Polish & Testing (Week 5)**

Goals:
- Refine UI/UX based on feedback
- Write comprehensive tests
- Document the interface
- Deprecate old React app

Tasks:
- [ ] Write unit tests for all composables
- [ ] Write unit tests for key components
- [ ] Write integration tests for critical workflows
- [ ] Optional: E2E tests with Playwright
- [ ] Accessibility audit (keyboard navigation, ARIA labels)
- [ ] Performance optimization (lazy loading, code splitting)
- [ ] Add keyboard shortcuts
- [ ] Write user documentation
- [ ] Remove old React app from `src/web/`
- [ ] Update deployment configuration

Deliverables:
- Test coverage >80%
- All critical paths tested
- Documentation complete
- Old React app removed
- Production-ready Vue interface

---

## 12. Migration Plan

### Deprecating React App

**Steps to remove old React app:**

1. **Backup** (optional):
   - Tag current state: `git tag web-react-backup`
   - Archive to separate branch: `git checkout -b archive/react-web`
   - Commit and push: `git push origin archive/react-web`

2. **Remove files**:
   ```bash
   rm -rf src/web/src/*.tsx
   rm -rf src/web/node_modules/react*
   rm src/web/package.json
   rm src/web/tsconfig.json
   ```

3. **Update .gitignore** (if React-specific entries exist)

4. **Commit removal**:
   ```bash
   git add src/web/
   git commit -m "chore: deprecate React-based governance web interface"
   ```

### Transitioning to Vue

**Steps to introduce Vue app:**

1. **Parallel development** (during Phases 1-5):
   - Develop Vue app in separate directory temporarily: `src/web-vue/`
   - Keep React app running for reference
   - Don't break existing functionality

2. **Testing phase**:
   - Deploy Vue app to staging environment
   - User acceptance testing
   - Compare feature parity with React app
   - Fix bugs and polish

3. **Cutover**:
   - Stop React dev server
   - Move Vue app: `mv src/web-vue/* src/web/`
   - Update documentation references
   - Update deployment scripts

4. **Post-cutover**:
   - Monitor for issues
   - Gather user feedback
   - Iterate on improvements

### Data Migration

No data migration needed since:
- Both apps consume same backend APIs
- No frontend-specific data stored
- User preferences in localStorage (can be reset)

### User Communication

**Before migration:**
- Announce new interface coming
- Show preview/screenshots
- Highlight improvements
- Provide timeline

**During migration:**
- "New interface available" banner
- Option to try new interface (beta)
- Feedback mechanism

**After migration:**
- Release notes
- Video walkthrough (optional)
- Support channel for questions

---

## 13. Future Enhancements

**Phase 6+ (Future)**

Features to consider after initial launch:

**Chat Widget Integration:**
- Integrate @cohesive/mcp ChatWidget component
- Context-aware AI assistance throughout interface
- Persistent conversations across navigation

**Advanced Features:**
- Manifest versioning and history
- Manifest templates (save commonly used configurations)
- Bulk operations (approve multiple pipelines)
- Import/export manifests (JSON files)
- Manifest cloning across namespaces
- Manifest comparison tool (diff two manifests)

**Collaboration:**
- Comments on pipeline reviews
- @mentions for requesting input
- Review assignments (route to specific reviewers)
- Approval workflows (multi-stage approvals)

**Analytics:**
- Dashboard charts (manifests over time, approval rates)
- Pipeline execution time metrics
- Most-used capabilities/patterns
- User activity tracking

**Developer Tools:**
- Manifest JSON editor with schema validation
- GraphQL query builder for manifest data
- API testing playground
- Webhook configuration for pipeline events

**Accessibility:**
- Full keyboard navigation
- Screen reader optimization
- High contrast mode
- Reduced motion mode

**Performance:**
- Virtual scrolling for large tables
- Progressive loading for pattern library
- Service worker for offline capability
- Optimistic UI updates

---

## Conclusion

This design document provides a comprehensive blueprint for rebuilding the Cohesive governance web interface using Vue 3. The manifest-first approach with dual creation paths (AI-assisted and manual) aligns with the platform's governance principles while providing flexibility for different user preferences.

**Key Success Criteria:**
- ✅ Consistent with generated apps (Vue 3, PrimeVue, @cohesive/ui)
- ✅ Manifest management as primary focus
- ✅ Progressive validation with clear feedback
- ✅ Full-page review experience for Human Gate
- ✅ Composable-based state management (matches generated patterns)
- ✅ Comprehensive error handling
- ✅ Production-ready with >80% test coverage

**Next Steps:**
1. Review and approve this design
2. Begin Phase 1 implementation (foundation)
3. Iterate based on feedback
4. Launch to platform administrators
5. Gather feedback and plan enhancements

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
**Authors:** Platform Team
**Reviewers:** TBD
**Status:** Awaiting Approval
