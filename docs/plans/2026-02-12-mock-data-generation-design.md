# Mock Data Generation System - Design Document

**Created:** 2026-02-12
**Status:** Design Complete
**Phase:** 1 (MVP)

---

## Executive Summary

A hybrid mock data generation system that enables developers to define parameterized scenario templates in governance, then execute them per-app with realistic, relationship-aware data generation. The system supports complex entity hierarchies, nested arrays, conditional field logic, and spatial/temporal distributions for testing and demo scenarios.

**Key Innovation:** Templates are parameterized recipes (not static data) that generate fresh, realistic data on each execution while preserving complex relationships and business logic.

---

## 1. Architecture Overview

### Storage & Organization
- **Templates:** `manifests/{app}/mock-templates/{name}.json`
- **Co-located** with entity manifests for versioning and discoverability
- **Git-versioned** for change tracking and collaboration
- **Parameterized recipes** generate data at runtime (not static snapshots)

### Execution Model
- **Per-app CLI:** `npm run seed` (from within `apps/{app}/`)
- **Hybrid interface:**
  - Interactive wizard (default) for exploration
  - Scripted flags for automation/CI
- **Generation at runtime** using `@faker-js/faker` + smart defaults
- **Default behavior:** Append to existing data (supports `--clear` flag)
- **System seed user:** Auto-created for audit/assignment fields (configurable)

### User Context & System Seed User

**Problem:** Entities with `audit` and `assignment` capabilities require user references (`created_by`, `updated_by`, `assigned_to`), but no users exist during initial seeding.

**Solution (Hybrid Approach):**

1. **System Seed User (Automatic)**
   - CLI ensures default seed user exists before generation
   - ID: `seed-user-001` (configurable via parameter)
   - Used for all audit fields by default
   - Created if not exists: `INSERT INTO users (id, username, email, full_name) VALUES ('seed-user-001', 'system.seed', 'seed@system.local', 'System Seed User')`

2. **Template Can Generate Users**
   - If `User` entity manifest exists, templates can include users
   - Users generated first (dependency order)
   - Referenced in assignments for realistic scenarios

3. **Template Parameters**
   - `systemUserId`: Override default system user (e.g., for staging environments)
   - `generateUsers`: Boolean to enable user generation (default: false)
   - `userCount`: Number of users to generate (if enabled)

4. **Smart Defaults for User Fields**
   - `created_by` → `{{systemUserId}}` (default: `seed-user-001`)
   - `updated_by` → `{{systemUserId}}` (default: `seed-user-001`)
   - `assigned_to` → Template-specific (random from generated users, or system user)

**Example with user generation:**

```json
{
  "name": "case-management-with-staff",
  "parameters": {
    "systemUserId": { "type": "string", "default": "seed-user-001" },
    "generateUsers": { "type": "boolean", "default": true },
    "userCount": { "type": "integer", "default": 5 }
  },
  "entities": {
    "users": {
      "count": "{{userCount}}",
      "overrides": {
        "username": "{{internet.userName}}",
        "email": "{{internet.email}}",
        "role": "{{weighted(['case_manager':3, 'supervisor':1])}}"
      }
    },
    "family_cases": {
      "count": 20,
      "overrides": {
        "created_by": "{{systemUserId}}",
        "assigned_to": "{{random.arrayElement(users)}}"
      }
    }
  }
}
```

### Template Structure (Updated)

```json
{
  "name": "scenario-name",
  "description": "Human-readable description",
  "version": "1.0.0",
  "parameters": {
    "centerLat": { "type": "number", "default": 29.76 },
    "centerLng": { "type": "number", "default": -95.37 },
    "startTime": { "type": "datetime", "default": "now" },
    "severity": {
      "type": "enum",
      "values": ["minor", "major", "catastrophic"],
      "default": "major"
    }
  },
  "entities": {
    "incidents": {
      "count": 20,
      "distribution": {
        "type": "density-gradient",
        "center": ["{{centerLat}}", "{{centerLng}}"],
        "radius": 50,
        "falloff": "exponential"
      },
      "overrides": {
        "severity": "{{weighted(['low':10, 'medium':30, 'high':50, 'critical':10])}}"
      }
    },
    "resources": {
      "count": 50,
      "distribution": {
        "type": "radius",
        "center": ["{{centerLat}}", "{{centerLng}}"],
        "maxRadius": 100
      }
    },
    "assignments": {
      "strategy": "many-to-many",
      "perIncident": {"min": 2, "max": 5}
    }
  },
  "performance": {
    "batchSize": 1000,
    "parallelization": true
  }
}
```

---

## 2. Core Components (Updated)

### 2.1 Template Engine (Core Logic)

**Template Validator**
- JSON schema validation for template structure
- Parameter type validation
- Entity relationship validation

**Parameter Resolver**
- Merges user inputs with template defaults
- Validates parameter types and constraints
- Resolves parameter references in template (e.g., `{{centerLat}}`)

**Smart Defaults Engine**
- Infers faker rules from manifest fields (name + type + constraints)
- Respects enum values from manifests
- Handles encrypted fields with `encryptedFaker()` wrapper
- Skips computed fields (marked as `SKIP_COMPUTED`)

**Distribution Engine**
- **Spatial distributions:**
  - `radius`: Random points within radius from center
  - `bbox`: Random points within bounding box
  - `density-gradient`: Exponential falloff from center (realistic impact zones)
- **Temporal distributions:**
  - `timeline`: Spread records across date range
  - `sequential`: Evenly spaced in time
  - `burst`: Clustered around specific time

**Relationship Wiring Engine**
- **Sequential generation** with in-memory ID tracking
- **Relationship strategies:**
  - `many-to-many`: Auto-wire with random selection
  - `one-to-many`: Parent → multiple children
  - `one-to-one`: Exact 1:1 matching
  - `percent-of-parent`: Only subset of parents get children (e.g., 75%)
  - `per-entity`: Variable count per parent (`perHousehold: {min: 2, max: 6}`)

**NEW: Nested Array Generator**
- Generates nested object arrays (e.g., goals with action_steps)
- Supports 2+ levels of nesting
- Parent context available to child generators
- Example: `goals[].action_steps[].due_date` can reference `goals[].target_date`

**NEW: Conditional Field Evaluator**
- Evaluates conditions to determine which fields to populate
- Example: If `cost_type === 'labor'`, populate `personnel_id`
- Supports cross-entity lookups for auto-population

**NEW: Parent Context Tracker**
- Maintains parent entity data during child generation
- Enables parent field references: `{{parent.facility.gps_coordinates}}`
- Resolves circular references (defer to parent)

**NEW: Cross-Entity Lookup Resolver**
- Auto-populates fields from referenced entities
- Example: `unit_cost` looks up `personnel.hourly_rate` by `personnel_id`
- Caches referenced entities for performance

**NEW: System Seed User Setup**
- Ensures default seed user exists before generation
- Creates user if not found: `INSERT INTO users (id, username, email, full_name) VALUES ('seed-user-001', 'system.seed', 'seed@system.local', 'System Seed User')`
- Configurable via `systemUserId` parameter
- Used as default for `created_by`, `updated_by`, `assigned_to` fields

### 2.2 Generation Pipeline (Updated)

```
1. Load template
2. Resolve parameters (user input + defaults)
3. Ensure system seed user exists (create if needed)
4. Read entity manifests
5. Analyze dependencies (topological sort)
6. Smart defaults: Generate faker rules (use systemUserId for audit fields)
7. FOR EACH entity (in dependency order):
   a. Determine count (fixed, per-parent, percent)
   b. Apply distribution (spatial/temporal)
   c. Generate base records with faker
   d. Evaluate conditional fields
   e. Generate nested arrays (if applicable)
   f. Resolve parent references
   g. Perform cross-entity lookups
   h. Wire relationships (foreign keys)
   i. Batch insert to database
   j. Store IDs in memory for next entity
8. Report results (counts, time, errors)
```

### 2.3 User Interfaces

**CLI Wizard (Interactive)**
- Lists available templates
- Prompts for parameter values
- Shows parameter help text and defaults
- Validates inputs before proceeding
- Displays preview in dry-run mode

**CLI Executor (Scripted)**
- Direct command with flags: `--template=X --param=Y`
- Supports automation and CI/CD pipelines
- Same underlying logic as wizard

**Governance UI (Phase 1)**
- JSON editor with syntax highlighting
- Live schema validation
- Template library (browse, search, clone)
- Future: Form-based editor, test playground

### 2.4 Integration Points

**Manifest Reader**
- Reads entity manifests to understand fields, types, constraints
- Identifies relationships and foreign keys
- Extracts enum values and validation rules

**Faker Integration**
- Uses `@faker-js/faker` for realistic data
- Custom helpers:
  - `encryptedFaker()`: Generates then encrypts data
  - `weighted()`: Weighted random selection
  - `correlatedCost()`: Value correlated with another field
  - `nearPoint()`: Coordinates near a center point

**Database Client**
- Uses `@cohesive/db` for connection pooling
- Batch inserts for performance (configurable batch size)
- Transaction support for rollback on error

### 2.5 File Structure

```
src/generation/mock-data/
  ├── __tests__/
  │   ├── fixtures/
  │   │   ├── simple-template.json
  │   │   ├── complex-relationships.json
  │   │   ├── nested-arrays.json
  │   │   └── conditional-fields.json
  │   ├── template-validator.spec.ts
  │   ├── parameter-resolver.spec.ts
  │   ├── smart-defaults.spec.ts
  │   ├── entity-generator.spec.ts
  │   ├── distribution-engine.spec.ts
  │   ├── relationship-wiring.spec.ts
  │   ├── nested-array-generator.spec.ts
  │   ├── conditional-evaluator.spec.ts
  │   └── integration.spec.ts
  ├── template-validator.ts
  ├── parameter-resolver.ts
  ├── smart-defaults.ts
  ├── entity-generator.ts
  ├── distribution-engine.ts
  ├── relationship-wiring.ts
  ├── nested-array-generator.ts       # NEW
  ├── conditional-evaluator.ts        # NEW
  ├── parent-context-tracker.ts       # NEW
  ├── cross-entity-lookup.ts          # NEW
  ├── faker-helpers.ts                # NEW
  └── mock-data-cli.ts

apps/{app}/
  └── (generated by app generator, includes seed command)
```

---

## 3. Data Flow (Detailed Walkthrough)

**Scenario:** Developer runs `npm run seed` from `apps/emergency-mgmt/`

### Step 1: CLI Discovery
- Scans `manifests/emergency-mgmt/mock-templates/`
- Finds templates: `hurricane-response.json`, `wildfire.json`, `flood.json`
- Interactive wizard shows numbered list

### Step 2: Template Selection & Parameters
- User selects "Hurricane Response"
- Parameter resolver loads template parameters
- Wizard prompts with defaults:
  - "Center coordinates? (default: 29.76, -95.37)"
  - "Start time? (default: now)"
  - "Severity? (default: major)"
- Validates and merges with defaults

### Step 3: Manifest Analysis
- Loads manifests: `incident.json`, `resource.json`, `assignment.json`
- Smart defaults engine generates faker rules:
  - `incident.title: string` → `{{lorem.sentence}}`
  - `incident.severity: enum([low,medium,high,critical])` → `{{random.arrayElement}}` with template override weights
  - `incident.latitude: number` → `{{location.nearPoint(centerLat, centerLng, 10km)}}`
  - `incident.reported_at: timestamp` → `{{date.between(startTime, startTime+24h)}}`

### Step 4: Dependency Analysis
- Topological sort of entities
- Result: `incidents` and `resources` independent, `assignments` depends on both

### Step 5: Generation & Insertion

**5.1 Generate Incidents (20 records)**
- Apply density-gradient distribution (more near center, fewer at edges)
- For each incident:
  - Generate base fields with faker
  - Apply overrides from template (weighted severity)
  - Apply parameter-based generation (coordinates near center)
- Batch insert to database
- Store returned IDs: `[1, 2, 3, ..., 20]`

**5.2 Generate Resources (50 records)**
- Apply radius distribution (random within 100km of center)
- Generate base fields with faker
- Batch insert to database
- Store returned IDs: `[1, 2, 3, ..., 50]`

**5.3 Generate Assignments (many-to-many)**
- For each incident (using stored IDs):
  - Random count between 2-5 (from `perIncident: {min: 2, max: 5}`)
  - Randomly select resource IDs
  - Create assignment record with foreign keys
- Generate ~75 assignment records
- Batch insert to database

### Step 6: Reporting
- Display summary:
  ```
  ✓ Created 145 records in 1.2s
    • 20 incidents
    • 50 resources
    • 75 assignments
  ```

---

## 4. Advanced Features (Edge Cases)

### 4.1 Nested Array Generation

**Example:** FamilyCase with goals containing action_steps

```json
{
  "family_cases": {
    "count": 10,
    "nestedArrays": {
      "goals": {
        "count": { "min": 2, "max": 4 },
        "fields": {
          "roma_domain": "{{random.arrayElement(['employment', 'housing'])}}",
          "target_date": "{{date.future(6_months)}}",
          "status": "in_progress",
          "action_steps": {
            "count": { "min": 3, "max": 6 },
            "fields": {
              "step": "{{lorem.sentence}}",
              "due_date": "{{date.between(now, parent.goal.target_date)}}",
              "completed": "{{boolean(30)}}"
            }
          }
        }
      }
    }
  }
}
```

**Implementation:**
- Nested array generator recurses into array fields
- Parent context tracker maintains `parent.goal` scope
- Child generators can reference parent fields
- Supports arbitrary nesting depth (2-3 levels typical)

### 4.2 Conditional Field Generation

**Example:** CostLineItem with type-specific fields

```json
{
  "cost_line_items": {
    "count": 100,
    "overrides": {
      "cost_type": "{{weighted(['labor':40, 'equipment':30, 'materials':30])}}"
    },
    "conditionalFields": [
      {
        "condition": "cost_type === 'labor'",
        "fields": {
          "personnel_id": "{{random.arrayElement(personnel)}}",
          "unit_cost": "{{lookupFromEntity(personnel, personnel_id, 'hourly_rate')}}"
        }
      },
      {
        "condition": "cost_type === 'equipment'",
        "fields": {
          "equipment_id": "{{random.arrayElement(equipment)}}",
          "unit_cost": "{{lookupFromEntity(equipment, equipment_id, 'hourly_rate')}}"
        }
      }
    ]
  }
}
```

**Implementation:**
- Conditional evaluator checks conditions after base field generation
- Executes field generators only when condition matches
- Cross-entity lookup resolver fetches referenced data
- Caches referenced entities for performance

### 4.3 Parent Field References

**Example:** DamageAssessment inherits GPS from Facility

```json
{
  "facilities": { "count": 100 },
  "damage_assessments": {
    "strategy": "percent-of-parent",
    "coverage": 75,
    "matchOn": "facility_id",
    "overrides": {
      "gps_coordinates": "{{parent.facility.gps_coordinates}}",
      "estimated_damage_cost": "{{correlatedCost(damage_category)}}"
    }
  }
}
```

**Implementation:**
- Parent context tracker maintains reference to parent record
- `parent.facility` resolves to actual facility data
- Supports dot notation for nested field access
- Validates parent field exists before generation

### 4.4 Per-Parent Child Generation

**Example:** Variable number of persons per household

```json
{
  "households": { "count": 50 },
  "persons": {
    "strategy": "per-entity",
    "perHousehold": { "min": 2, "max": 6 },
    "foreignKey": "household_id",
    "distribution": "age-realistic",
    "overrides": {
      "relationship_to_head": "{{distribute(['head_of_household':1, 'spouse':0.7, 'child':2.5])}}"
    }
  }
}
```

**Implementation:**
- For each household, randomly determine child count (2-6)
- Generate that many persons
- Age distribution: adults (25-65), children (0-17), seniors (65+)
- Relationship distribution: exactly 1 head, optional spouse, multiple children

### 4.5 Encrypted Field Handling

**Example:** Generate realistic but fake SSN, encrypt before insertion

```json
{
  "persons": {
    "count": 100,
    "overrides": {
      "ssn": "{{encryptedFaker('datatype.number({min: 100000000, max: 999999999})')}}"
    }
  }
}
```

**Implementation:**
- `encryptedFaker()` helper generates data
- Encrypts using platform encryption utilities
- Follows same encryption as production code
- Never stores plaintext in database

### 4.6 Computed Field Skipping

**Example:** Age is computed from date_of_birth, skip generation

```json
{
  "persons": {
    "count": 100,
    "overrides": {
      "date_of_birth": "{{date.birthdate({mode: 'age', min: 0, max: 95})}}",
      "age": "SKIP_COMPUTED"
    }
  }
}
```

**Implementation:**
- Smart defaults engine detects `computed: true` in manifest
- Skips faker generation for computed fields
- Allows database triggers/functions to calculate values
- Special `SKIP_COMPUTED` override for explicit control

### 4.7 Circular Reference Resolution

**Example:** Person belongs to Household, but one Person is head of Household

```json
{
  "persons": {
    "strategy": "per-entity",
    "perHousehold": { "min": 2, "max": 6 },
    "circularReference": {
      "field": "household_id",
      "resolution": "defer-to-parent"
    }
  }
}
```

**Implementation:**
- Parent context tracker maintains household reference
- First person gets `relationship_to_head: 'head_of_household'`
- Subsequent persons reference same household
- Avoids infinite recursion with deferred resolution

---

## 5. Error Handling & Operations

### 5.1 Validation Errors (Fail Fast)

**Invalid template JSON**
- Schema validation catches structural errors
- Shows helpful error with line number and expected format
- Exit before generation starts

**Missing required parameters**
- Parameter resolver validates all required params provided
- Interactive wizard prompts for missing values
- Scripted mode shows error with required parameter list

**Invalid parameter values**
- Type validation (number, date, enum, etc.)
- Range validation (min/max)
- Pattern validation (regex)
- Helpful error message with valid options

**Manifest not found**
- Clear error: "Entity 'Incident' not found in manifests/emergency-mgmt/"
- Lists available entities
- Suggests checking entity name spelling

**Relationship validation**
- Detects missing foreign key fields
- Validates referenced entities exist
- Checks for circular dependencies (infinite loops)

### 5.2 Generation Errors (Graceful Degradation)

**Foreign key constraint violation**
- Retry with different ID selection (up to 3 attempts)
- If repeated failure, rollback transaction and report
- Log warning for investigation

**Database connection failure**
- Rollback transaction if mid-generation
- Clear error message: "Database not running. Run: npm run up"
- Exit with helpful troubleshooting steps

**Faker generation failure**
- Log warning with field name and faker rule
- Fall back to simple default (empty string, 0, etc.)
- Continue generation (don't fail entire batch)

**Conditional field evaluation error**
- Log error with condition and field name
- Skip conditional fields (use base generation only)
- Report warning in summary

**Parent reference not found**
- Clear error: "Parent reference 'facility.gps_coordinates' not found"
- Show available parent fields
- Suggest checking template syntax

### 5.3 Operational Commands

```bash
# List available templates
npm run seed -- --list

# Inspect template details
npm run seed -- --inspect=hurricane-response

# Show current data counts per entity
npm run seed -- --stats

# Preview without inserting (dry run)
npm run seed -- --template=hurricane --dry-run

# Clear all seeded data
npm run seed -- --clear

# Clear specific entities
npm run seed -- --clear-entity=incidents

# Run template with custom parameters
npm run seed -- --template=hurricane --center-lat=29.76 --severity=catastrophic

# Append to existing data (default)
npm run seed -- --template=wildfire

# Replace all data (clear first, then seed)
npm run seed -- --template=hurricane --clear

# Batch size for performance tuning
npm run seed -- --template=hurricane --batch-size=500

# Verbose logging for debugging
npm run seed -- --template=hurricane --verbose
```

### 5.4 Performance Monitoring

**Metrics tracked:**
- Total generation time
- Time per entity
- Records generated per second
- Database insertion time
- Memory usage

**Output example:**
```
✓ Created 10,145 records in 3.2s (3,170 records/sec)

Breakdown:
  • households (1000 records) - 0.4s
  • persons (3500 records) - 0.9s
  • family_cases (1000 records) - 0.5s
  • services (3500 records) - 0.8s
  • documents (1145 records) - 0.6s

Database: 2.1s (65% of total)
Generation: 1.1s (35% of total)
Peak memory: 45 MB
```

---

## 6. Testing Strategy

### 6.1 Unit Tests

**Template Validator** (`template-validator.spec.ts`)
- Valid template structures
- Invalid templates (missing fields, wrong types)
- Parameter validation
- Entity relationship validation

**Parameter Resolver** (`parameter-resolver.spec.ts`)
- Type validation (number, date, enum, string)
- Default value merging
- Parameter reference resolution
- Edge cases (null, undefined, empty)

**Smart Defaults Engine** (`smart-defaults.spec.ts`)
- Field name inference (`title` → sentence, `email` → email)
- Field type inference (string, number, date, boolean)
- Constraint respect (enum values, min/max)
- Parameter-aware generation (coordinates near center)

**Distribution Engine** (`distribution-engine.spec.ts`)
- Radius distribution (points within radius)
- Bbox distribution (points within bounding box)
- Density-gradient (exponential falloff)
- Timeline distribution (spread across date range)

**Relationship Wiring** (`relationship-wiring.spec.ts`)
- Many-to-many with random selection
- One-to-many (parent → children)
- One-to-one matching
- Percent-of-parent (75% coverage)
- Per-entity (variable count per parent)

**Nested Array Generator** (`nested-array-generator.spec.ts`)
- 2-level nesting (goals → action_steps)
- 3-level nesting (edge case)
- Parent context passing
- Nested date references (child.due_date < parent.target_date)

**Conditional Evaluator** (`conditional-evaluator.spec.ts`)
- Simple conditions (field === value)
- Complex conditions (field in array)
- Cross-entity lookups
- Fallback when condition fails

### 6.2 Integration Tests

**End-to-end generation** (`integration.spec.ts`)
- Load real template → generate → verify database records
- Use emergency-mgmt manifests
- Verify counts match template specification
- Verify foreign keys resolve correctly

**Real manifest compatibility**
- Test against BRCA manifests (complex nested arrays)
- Test against FEMA PA manifests (conditional fields, lookups)
- Verify generated data passes manifest validation (Zod schemas)

**Parameter variations**
- Same template, different parameters → different results
- Verify parameterization works end-to-end
- Test edge values (min, max, boundary conditions)

**Relationship integrity**
- Verify all foreign keys reference existing records
- No orphaned records
- No constraint violations
- Circular references handled correctly

**Performance benchmarks**
- Generate 1,000 records → measure time
- Generate 10,000 records → measure time and memory
- Batch size optimization (100 vs 500 vs 1000)
- Parallelization benefits

### 6.3 Test Templates (Fixtures)

```
src/generation/mock-data/__tests__/fixtures/
  ├── simple-template.json           # Minimal valid template
  ├── complex-relationships.json     # Many-to-many, one-to-many
  ├── nested-arrays.json              # Goals with action_steps
  ├── conditional-fields.json         # Cost line items with lookups
  ├── parent-references.json          # Damage assessments → facilities
  ├── encrypted-fields.json           # SSN, addresses
  ├── computed-fields.json            # Age from DOB
  ├── invalid-template.json           # Schema violations
  ├── parameter-variations.json       # Multiple parameter types
  └── large-scale.json                # 10k+ records for performance
```

### 6.4 Validation Checks

**Generated data passes manifest validation**
- Load generated records from database
- Run through Zod schemas (same as API validation)
- All records must pass validation
- Report any validation failures

**Foreign keys reference existing records**
- Query database for orphaned foreign keys
- All FKs must have matching parent records
- No constraint violations

**Distributions respect parameters**
- Coordinates within specified radius
- Dates within specified range
- Counts match template specification

**Counts match template specifications**
- Expected 20 incidents → verify exactly 20
- Expected 2-5 assignments per incident → verify range
- Expected 75% coverage → verify ≈75%

**Encrypted fields are encrypted**
- Verify SSN is not plaintext
- Verify addresses are encrypted
- Decrypt and verify format matches pattern

**Computed fields are correct**
- Age matches date_of_birth calculation
- Total_cost = quantity × unit_cost
- Project_size based on estimated_cost threshold

---

## 7. Template Examples

See Section 4 (Advanced Features) for detailed examples. Summary:

1. **BRCA: New Family Intake Rush** - Per-household child generation, weighted enums
2. **BRCA: Active Case Management** - Nested arrays (goals → action_steps)
3. **FEMA PA: Hurricane Impact** - Density-gradient distribution, parent references
4. **FEMA PA: Detailed Costing** - Conditional fields, cross-entity lookups
5. **Large-Scale Edge Cases** - Encrypted fields, computed fields, performance

---

## 8. Governance UI (Phase 1)

### 8.1 Template Library View

**Features:**
- List all templates for current app
- Search by name or description
- Filter by entity types used
- Sort by recently used, name, creation date

**UI Components:**
- Template card (name, description, entity count)
- "Clone" button (duplicate and modify)
- "Run" button (execute with defaults)
- "Edit" button (open JSON editor)

### 8.2 JSON Editor

**Features:**
- Syntax highlighting (JSON)
- Line numbers
- Auto-completion for entity names, field names
- Live validation (schema errors highlighted)
- Preview pane (shows resolved template with sample parameters)

**Validation Display:**
- Green checkmark: Valid template
- Red error icon: Schema violations with line numbers
- Yellow warning: Best practice suggestions

### 8.3 Template Creation Wizard (Future - Phase 2)

**Step 1: Basic Info**
- Template name, description
- Select entities to include

**Step 2: Entity Configuration**
- Set counts for each entity
- Configure distributions
- Set overrides

**Step 3: Relationships**
- Configure relationship strategies
- Set per-entity counts

**Step 4: Parameters**
- Define parameters (name, type, default)
- Map parameters to entity overrides

**Step 5: Review & Save**
- Preview generated template JSON
- Test run (dry run)
- Save to manifests/

---

## 9. Implementation Roadmap

### Phase 1: MVP (Weeks 1-4)

**Week 1: Foundation**
- Template validator with JSON schema
- Parameter resolver (type validation, defaults)
- Smart defaults engine (name + type + constraints)
- Basic faker integration

**Week 2: Core Generation**
- Entity generator with faker
- Sequential relationship wiring (in-memory IDs)
- Distribution engine (radius, bbox, timeline)
- Database integration (batch inserts)

**Week 3: Advanced Features**
- Nested array generator (2 levels)
- Conditional field evaluator
- Parent context tracker
- Cross-entity lookup resolver
- Encrypted field handling

**Week 4: CLI & Testing**
- CLI wizard (interactive)
- CLI executor (scripted flags)
- Comprehensive unit tests
- Integration tests with real manifests
- Documentation and examples

### Phase 2: Enhanced Capabilities (Weeks 5-6)

**Week 5: Governance UI**
- Template library view (browse, search)
- JSON editor with validation
- Template cloning
- Dry-run preview

**Week 6: Advanced Distributions**
- Density-gradient with custom falloff curves
- Correlated value generation
- Time-series patterns (bursts, waves)
- Geographic clustering algorithms

### Phase 3: Optimization & Scale (Weeks 7-8)

**Week 7: Performance**
- Parallelization (independent entities)
- Streaming inserts (large datasets)
- Memory optimization
- Caching for referenced entities

**Week 8: Quality of Life**
- Template marketplace (share templates across apps)
- Snapshot mode (freeze good scenarios)
- Import/export templates
- Template versioning

### Future: MCP Integration (Phase 4)

**Conversational Interface:**
```
User: "Create 50 hurricane incidents in Houston starting last Monday"
AI: [Generates template with parameters]
AI: "Preview: 50 incidents, centered at 29.76/-95.37, spanning Aug 28-29"
User: "Looks good, run it"
AI: [Executes template, reports results]
```

**Implementation:**
- MCP skill for mock data generation
- Natural language → template parameter extraction
- Template recommendation based on app context
- Conversational refinement of parameters

---

## 10. Success Criteria

### Phase 1 MVP

✅ Template validator accepts all valid templates, rejects invalid
✅ Parameter resolver handles all parameter types correctly
✅ Smart defaults generate realistic data for 90%+ of fields
✅ Relationship wiring creates valid foreign keys (no constraint violations)
✅ Nested arrays generate 2+ levels correctly
✅ Conditional fields populate based on conditions
✅ Parent references resolve correctly
✅ Encrypted fields are properly encrypted
✅ Computed fields are skipped
✅ CLI wizard provides good UX (interactive)
✅ CLI executor supports automation (scripted)
✅ 100+ unit tests passing
✅ Integration tests with BRCA and FEMA PA manifests passing
✅ Can generate 10,000+ records in <10 seconds
✅ Documentation complete with examples

### Phase 2 Enhancements

✅ Governance UI template library functional
✅ JSON editor with live validation
✅ Dry-run preview shows realistic data
✅ Advanced distributions (density-gradient) working

### Phase 3 Optimization

✅ Parallelization reduces generation time by 40%+
✅ Can generate 100,000+ records without memory issues
✅ Template marketplace with 5+ shared templates

---

## 11. Open Questions (To Resolve During Implementation)

1. **Encryption library:** Which encryption library does the platform use? Need to integrate `encryptedFaker()` with it.

2. **Geography field format:** What format for GPS coordinates? PostGIS `geography` type? JSON `{lat, lng}`? GeoJSON?

3. **Batch size tuning:** What's the optimal batch size for different databases? Test 100, 500, 1000.

4. **Parallelization strategy:** Can we safely parallelize independent entities? What about database connection pooling?

5. **Template versioning:** Should templates have version numbers? How to handle breaking changes?

6. **Cross-app templates:** Should some templates be shareable across apps (e.g., generic "people" generator)?

7. **Manifest metadata for faker rules:** When should faker rules move from templates into manifest metadata? What's the migration path?

8. **Performance vs. realism trade-off:** Should we cache faker results (faster but less realistic) or generate fresh each time (slower but more realistic)?

---

## 12. Dependencies

**npm packages:**
- `@faker-js/faker` - Realistic data generation
- `@cohesive/db` - Database connection pooling
- `@cohesive/types` - TypeScript types
- `@cohesive/validation` - Manifest validation (Zod schemas)

**Platform components:**
- Manifest reader (existing)
- Entity generators (existing patterns to follow)
- CLI utilities (existing in app generator)

**External services (optional, future):**
- NFHL API (flood zone lookups) - for FEMA PA realism
- National Register API (historic property) - for FEMA PA compliance

---

## 13. Risk Mitigation

**Risk: Templates become too complex to maintain**
- Mitigation: Start simple, iterate based on usage
- Mitigation: Good documentation with examples
- Mitigation: Template validation catches errors early

**Risk: Generated data doesn't match production patterns**
- Mitigation: Smart defaults based on real manifests
- Mitigation: Template overrides for app-specific patterns
- Mitigation: User feedback loop to improve defaults

**Risk: Performance issues with large datasets**
- Mitigation: Batch inserts from day 1
- Mitigation: Benchmark early and often
- Mitigation: Parallelization for independent entities

**Risk: Encrypted fields expose sensitive data patterns**
- Mitigation: Use platform's encryption utilities
- Mitigation: Generate realistic but completely fake data
- Mitigation: Security review of generated data

**Risk: Relationship wiring creates invalid foreign keys**
- Mitigation: Extensive testing with constraint validation
- Mitigation: Transaction rollback on error
- Mitigation: Dry-run mode to preview before insertion

---

## Appendix A: Template JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["name", "description", "entities"],
  "properties": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9-]*$"
    },
    "description": {
      "type": "string"
    },
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$"
    },
    "parameters": {
      "type": "object",
      "patternProperties": {
        "^[a-zA-Z][a-zA-Z0-9_]*$": {
          "type": "object",
          "required": ["type"],
          "properties": {
            "type": {
              "enum": ["string", "number", "integer", "boolean", "date", "datetime", "enum"]
            },
            "default": {},
            "description": { "type": "string" },
            "values": { "type": "array" },
            "min": { "type": "number" },
            "max": { "type": "number" }
          }
        }
      }
    },
    "entities": {
      "type": "object",
      "patternProperties": {
        "^[A-Z][a-zA-Z0-9_]*$": {
          "type": "object",
          "properties": {
            "count": {
              "oneOf": [
                { "type": "integer", "minimum": 1 },
                { "type": "string", "pattern": "^\\{\\{.*\\}\\}$" }
              ]
            },
            "strategy": {
              "enum": ["many-to-many", "one-to-many", "one-to-one", "percent-of-parent", "per-entity"]
            },
            "distribution": {
              "type": "object",
              "required": ["type"],
              "properties": {
                "type": {
                  "enum": ["radius", "bbox", "density-gradient", "timeline", "sequential", "burst"]
                }
              }
            },
            "overrides": {
              "type": "object"
            },
            "conditionalFields": {
              "type": "array",
              "items": {
                "type": "object",
                "required": ["condition", "fields"],
                "properties": {
                  "condition": { "type": "string" },
                  "fields": { "type": "object" }
                }
              }
            },
            "nestedArrays": {
              "type": "object"
            }
          }
        }
      }
    },
    "performance": {
      "type": "object",
      "properties": {
        "batchSize": { "type": "integer", "minimum": 1, "maximum": 10000 },
        "parallelization": { "type": "boolean" }
      }
    }
  }
}
```

---

## Appendix B: Faker Helper Functions

```typescript
// Custom faker helpers

/**
 * Generates and encrypts data
 */
function encryptedFaker(fakerExpression: string): string {
  const plaintext = evaluateFaker(fakerExpression);
  return encrypt(plaintext); // Uses platform encryption
}

/**
 * Weighted random selection
 */
function weighted<T>(weights: Record<T, number>): T {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let random = Math.random() * total;

  for (const [value, weight] of entries) {
    random -= weight;
    if (random <= 0) return value as T;
  }

  return entries[entries.length - 1][0] as T;
}

/**
 * Value correlated with another field
 */
function correlatedCost(damageCategory: string): number {
  const baseCosts = {
    'none': 0,
    'minor': 5000,
    'major': 50000,
    'destroyed': 500000
  };

  const base = baseCosts[damageCategory] || 0;
  const variance = base * 0.3; // ±30%
  return base + (Math.random() * variance * 2 - variance);
}

/**
 * Coordinates near a center point
 */
function nearPoint(centerLat: number, centerLng: number, radiusKm: number): [number, number] {
  const radiusDegrees = radiusKm / 111; // ~111km per degree
  const angle = Math.random() * 2 * Math.PI;
  const distance = Math.random() * radiusDegrees;

  return [
    centerLat + distance * Math.cos(angle),
    centerLng + distance * Math.sin(angle)
  ];
}

/**
 * Lookup value from another entity
 */
function lookupFromEntity(entityArray: any[], id: any, field: string): any {
  const entity = entityArray.find(e => e.id === id);
  return entity ? entity[field] : null;
}

/**
 * Generate age-realistic distribution
 */
function ageRealisticBirthdate(relationship: string): Date {
  const ageRanges = {
    'head_of_household': { min: 25, max: 65 },
    'spouse': { min: 25, max: 65 },
    'child': { min: 0, max: 17 },
    'parent': { min: 50, max: 85 },
    'grandparent': { min: 65, max: 95 }
  };

  const range = ageRanges[relationship] || { min: 18, max: 75 };
  return faker.date.birthdate({ mode: 'age', min: range.min, max: range.max });
}
```

---

**End of Design Document**
