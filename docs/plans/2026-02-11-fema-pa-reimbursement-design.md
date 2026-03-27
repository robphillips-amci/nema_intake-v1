# FEMA Public Assistance Reimbursement Platform - Design Document

**Date:** 2026-02-11
**Status:** Design Complete - Ready for Implementation
**Namespace:** `fema-pa`
**Phase:** 1 (MVP) - Pre-Event Readiness + Project Worksheet Development

---

## Executive Summary

This design creates a disaster reimbursement application that addresses the critical gap in FEMA Public Assistance (PA) program administration: **most jurisdictions lose millions in eligible reimbursement due to poor pre-disaster preparation and inadequate documentation**.

The platform follows a "readiness-first" architecture where jurisdictions load critical data (personnel, equipment, facilities, policies) **before disasters occur**, enabling instant validation, cost estimation, and compliance checking during the high-stress disaster response period.

**Core Value Proposition:**
- **Pre-disaster:** Load personnel rosters, equipment inventory, facilities, policies → validated against FEMA requirements
- **During disaster:** Capture damage assessments → auto-enriched with compliance flags (flood zones, historic status, insurance)
- **Post-disaster:** Create Project Worksheets → auto-populated costs from pre-loaded data → validated against FEMA rules and historical benchmarks → submitted with complete documentation

---

## Architecture Overview

### Three-Tier Data Model

**1. Reference Data Layer** (external sources, not manifests)
- FEMA equipment rates, NIMS resource types, flood zones, per diem rates, cost benchmarks
- 25 external data sources synced into PostgreSQL lookup tables via scheduled API integration
- Used for validation but not directly managed by users

**2. Readiness Entities** (5 manifests, pre-disaster setup)
- Personnel, Equipment, Facilities, Policies, MutualAidAgreements
- Created during calm periods, validated against reference data
- Provide the foundation for rapid disaster response

**3. Operational Entities** (5 manifests, active during/after disaster)
- ProjectWorksheet, DamageAssessment, CostLineItem, Documentation, SpecialConsideration
- Created during/after disaster, validate against readiness + reference data
- Drive the reimbursement workflow through approval and submission

### Key Architectural Decision

Rather than creating manifests for all 25 external data sources, we create **10 core operational entities** that *consume* those sources via validation rules. For example, the Equipment entity won't store FEMA rate schedules—it'll reference them via `fema_cost_code` foreign key to the synced lookup table.

This separation keeps the governance model clean while leveraging external authoritative data sources.

---

## Entity Manifests

### Readiness Entities (Pre-Disaster)

#### 1. Personnel

**Purpose:** Track every employee who might work on disaster response, with pre-validated pay rates and fringe benefits.

**Key Fields:**
- `employee_id` (string, unique) - Matches payroll system exactly
- `full_name` (string, required) - MUST match payroll records (common denial reason)
- `job_title` (string, required)
- `department` (string, required)
- `hourly_rate` (decimal) - Base pay rate
- `salary_annual` (decimal) - For exempt employees
- `budget_status` (enum: budgeted, unbudgeted, required) - **Critical for eligibility**
- `employment_type` (enum: permanent, temporary, seasonal, contract, required)
- `normal_work_schedule` (json) - For overtime calculation
- `fringe_rate_regular` (decimal, required) - ST fringe percentage
- `fringe_rate_overtime` (decimal, required) - OT fringe percentage (always lower)

**Validation Rules:**
- Budgeted employees' straight-time is generally ineligible for Cat A/B emergency work
- `fringe_rate_overtime` must be < `fringe_rate_regular` (fixed benefits don't scale with OT)
- Names must exactly match payroll exports
- Either `hourly_rate` or `salary_annual` required (not both)

**Capabilities:**
- `audit` - Track all changes to pay rates and employment status
- `lifecycle` - States: active, inactive, terminated

**Business Rules:**
- Typical ST fringe: 40-80%
- Typical OT fringe: 10-25%
- Using same rate for both is WRONG and causes denials

---

#### 2. Equipment

**Purpose:** Applicant-owned equipment pre-matched to FEMA equipment rate schedules for instant cost calculation.

**Key Fields:**
- `equipment_id` (string, unique, required)
- `description` (string, required)
- `make_model_year` (string)
- `vin_serial` (string)
- `fema_cost_code` (string, required) - **Links to FEMA Schedule of Equipment Rates**
- `fema_hourly_rate` (decimal, required) - Rate effective at disaster declaration
- `ownership_status` (enum: owned, leased, rented, required)
- `qr_tag_id` (string, unique) - For field scanning
- `condition_documentation` (text) - Pre-disaster condition notes
- `normal_department` (string)

**Validation Rules:**
- `fema_cost_code` must exist in FEMA Schedule of Equipment Rates lookup table
- `fema_hourly_rate` must match rate for `fema_cost_code` (with tolerance for historical versions)
- Rate schedule version tied to disaster declaration date
- QR tag must be unique if provided

**Capabilities:**
- `audit` - Track equipment changes, deployments
- `lifecycle` - States: available, deployed, maintenance, retired

**Business Rules:**
- Pre-registration eliminates field identification problems
- QR tag scanning links directly to FEMA-approved rates
- Equipment owned by applicant = reimbursable at FEMA rate
- Rented equipment = reimbursable at actual rental cost (if reasonable)

---

#### 3. Facility

**Purpose:** Pre-loaded infrastructure inventory with auto-enriched compliance flags (flood zones, historic status, insurance).

**Key Fields:**
- `facility_id` (string, unique, required)
- `facility_name` (string, required)
- `address` (string, required)
- `gps_coordinates` (geography/point, required) - **Critical for geo-validation**
- `year_built` (integer) - Triggers historic property review if ≥45 years
- `facility_type` (enum: building, road, bridge, utility, park, water_system, wastewater, other, required)
- `replacement_value` (decimal)
- `insurance_carrier` (string)
- `insurance_coverage_amount` (decimal)
- `has_flood_insurance` (boolean)
- `flood_zone` (string) - **Auto-populated from FEMA NFHL API**
- `in_sfha` (boolean) - Special Flood Hazard Area flag (auto-populated)
- `historic_register_status` (enum: listed, eligible, not_listed, unknown)
- `historic_register_id` (string) - NRIS reference number
- `pre_disaster_photos` (array of file_references)

**Validation Rules:**
- On creation/GPS update: Query FEMA NFHL API to populate `flood_zone` and `in_sfha`
- On creation/year_built update: Query National Register API to check `historic_register_status`
- If `in_sfha` = true and `has_flood_insurance` = false: Flag mandatory insurance deduction warning
- If `year_built` < (current_year - 45) or `historic_register_status` = listed/eligible: Flag Section 106 EHP review requirement

**Capabilities:**
- `audit` - Track facility changes, damage history
- `lifecycle` - States: active, damaged, under_repair, demolished

**Business Rules:**
- Facilities in SFHA without flood insurance face mandatory reduction equal to what NFIP would have paid
- Any building 45+ years old may require Section 106 review (not just listed properties)
- Pre-loading dramatically accelerates damage assessment

---

#### 4. Policy

**Purpose:** Pre-disaster written policies that govern pay, procurement, and travel reimbursement.

**Key Fields:**
- `policy_type` (enum: pay, procurement, travel, mutual_aid, required)
- `policy_name` (string, required)
- `effective_date` (date, required) - **Must pre-date disaster**
- `policy_document` (file_reference, required) - PDF/DOCX upload
- `overtime_trigger_daily` (decimal) - Hours/day before OT
- `overtime_trigger_weekly` (decimal) - Hours/week before OT
- `hazard_pay_criteria` (text) - Non-discretionary activation criteria
- `callback_pay_criteria` (text)
- `micropurchase_threshold` (decimal) - Must be ≤ $50,000 (federal max)
- `simplified_acquisition_threshold` (decimal) - Must be ≤ $350,000 (federal max)
- `has_contingency_clause` (boolean) - **FEMA will deny if true**
- `uniformly_applied` (boolean) - Applied regardless of disaster declaration
- `ai_validation_results` (json) - AI-parsed policy compliance check

**Validation Rules:**
- `effective_date` must be before disaster declaration date (checked at project creation time)
- `micropurchase_threshold` ≤ 50000
- `simplified_acquisition_threshold` ≤ 350000
- AI scans `policy_document` for red flags:
  - Contingency language ("in the event of federal disaster...")
  - Discretionary criteria ("may be approved at manager's discretion...")
- FEMA's three criteria for premium pay:
  1. No contingency clause (`has_contingency_clause` = false)
  2. Uniformly applied (`uniformly_applied` = true)
  3. Non-discretionary activation criteria

**Capabilities:**
- `audit` - Track policy changes, versions
- `approval` - Legal review before activation
- `lifecycle` - States: draft, active, superseded

**Business Rules:**
- Policy modified specifically for a disaster = denied (City of Atlanta hazard pay)
- Discretionary language = denied (Town of Lyons straight-time)
- Must exist before disaster, not created in response to it

---

#### 5. MutualAidAgreement

**Purpose:** Executed agreements for EMAC and state/regional mutual aid deployments.

**Key Fields:**
- `agreement_type` (enum: emac, state_compact, regional, local, required)
- `agreement_name` (string, required)
- `parties` (array of strings, required) - Jurisdictions involved
- `effective_date` (date, required)
- `expiration_date` (date)
- `agreement_document` (file_reference, required)
- `cost_reimbursement_terms` (text)
- `resource_types_covered` (array of strings) - NIMS resource type IDs
- `notification_requirements` (text)
- `insurance_liability_terms` (text)
- `primary_contact_name` (string, required)
- `primary_contact_email` (string, required)
- `primary_contact_phone` (string, required)

**Validation Rules:**
- Agreement must be active: `current_date` between `effective_date` and `expiration_date`
- Deployed resources must match `resource_types_covered` (validated against NIMS RTLT)
- For `agreement_type` = emac: Must have EMAC enrollment documentation

**Capabilities:**
- `audit` - Track agreement usage, activations
- `lifecycle` - States: draft, executed, active, expired, terminated

**Business Rules:**
- EMAC deployment costs claimed under PA must comply with BOTH mutual aid agreement AND FEMA PA requirements
- This dual-compliance is where most SMAA reimbursement claims fail

---

### Operational Entities (During/After Disaster)

#### 6. ProjectWorksheet

**Purpose:** The core FEMA PA funding request. Each PW represents one eligible project seeking reimbursement.

**Key Fields:**
- `pw_number` (string, unique, auto_generated) - Pattern: "PW-{disaster_number}-{sequence}"
- `disaster_number` (string, required) - Links to FEMA disaster declaration
- `fema_pa_id` (string, required) - Applicant's FEMA PA identifier
- `project_title` (string, required)
- `damage_description` (text, required)
- `scope_of_work` (text, required)
- `category` (enum: a_debris_removal, b_emergency_protective, c_roads_bridges, d_water_control, e_buildings_equipment, f_utilities, g_parks_recreation, required)
- `project_size` (enum: small, large, computed) - Based on annual threshold
- `estimated_cost` (decimal, required)
- `actual_cost` (decimal)
- `federal_share_percentage` (decimal, default: 75) - Usually 75%, can be 90-100%
- `incident_start_date` (date, required)
- `incident_end_date` (date)
- `rpa_submission_deadline` (date, computed) - Declaration + 30 days
- `completion_deadline` (date, computed) - Cat A/B = 6mo, Cat C-G = 18mo
- `work_type` (enum: emergency, permanent, improved_project, alternate_project, required)
- `primary_facility_id` (reference to Facility)

**Validation Rules:**
- `category` in [a_debris_removal, b_emergency_protective]: `completion_deadline` = declaration_date + 6 months
- `category` in [c_roads_bridges, d_water_control, e_buildings_equipment, f_utilities, g_parks_recreation]: `completion_deadline` = declaration_date + 18 months
- `project_size` = small if `estimated_cost` < annual_threshold, else large
- Small projects: `estimated_cost` sufficient for obligation
- Large projects: `actual_cost` required with full documentation
- GPS coordinates of work must fall within FEMA-designated disaster area boundaries (validated against OpenFEMA GIS data)

**Capabilities:**
- `audit` - Full provenance of all changes
- `assignment` - Assign to project manager
- `approval` - Multi-level: supervisor → grants_manager → fema
- `sla` - Deadline tracking (RPA submission, completion)
- `lifecycle` - See below

**Lifecycle States:**
```
draft → ready_for_review → submitted_to_fema → under_fema_review →
obligated → in_progress → completed → closed
```

**Business Rules:**
- Annual threshold for FY2026: $1,062,900 (updated Oct 1 each year)
- Federal cost share typically 75%, but can be 90% for small/rural, 100% for emergency work in first 72 hours
- Late submission of RPA can result in project denial

---

#### 7. DamageAssessment

**Purpose:** Initial damage documentation, often created during Preliminary Damage Assessments (PDAs). Links to pre-loaded Facility to inherit all compliance metadata.

**Key Fields:**
- `assessment_id` (string, unique, auto_generated)
- `facility_id` (reference to Facility, required) - **Inherits all facility metadata**
- `disaster_number` (string, required)
- `assessment_date` (date, required)
- `assessor_name` (string, required)
- `damage_category` (enum: none, minor, major, destroyed, required)
- `estimated_damage_cost` (decimal)
- `damage_description` (text, required)
- `damage_photos` (array of file_references)
- `gps_coordinates` (geography/point) - Where damage occurred
- `in_designated_area` (boolean, computed) - **Auto-validated against FEMA GIS boundaries**
- `preliminary_eligibility` (enum: eligible, questionable, ineligible, needs_ehp_review, computed)
- `recommended_category` (enum: a, b, c, d, e, f, g)

**Validation Rules:**
- `gps_coordinates` must fall within FEMA-designated disaster county boundaries (query OpenFEMA Designated Counties GIS)
- If linked Facility has `in_sfha` = true: Auto-flag insurance deduction check
- If linked Facility has `year_built` < (current_year - 45) or `historic_register_status` in [listed, eligible]: Auto-flag Section 106 EHP review
- If linked Facility has `insurance_coverage_amount` > 0: Auto-flag insurance coordination

**Capabilities:**
- `audit` - Track assessment changes
- `assignment` - Assign to damage assessment team
- `lifecycle` - States: scheduled, in_progress, completed, converted_to_pw

**Business Rules:**
- Damage assessment inherits facility's pre-loaded compliance flags
- Pre-disaster facility photos compared with damage photos to document change
- GPS validation prevents claiming work outside designated disaster areas

---

#### 8. CostLineItem

**Purpose:** Individual cost entries within a Project Worksheet (labor, equipment, materials, contracts).

**Key Fields:**
- `project_worksheet_id` (reference to ProjectWorksheet, required)
- `cost_type` (enum: labor, equipment, materials, contract, other, required)
- `description` (string, required)
- `quantity` (decimal, required)
- `unit` (string, required) - hours, each, tons, cubic yards, etc.
- `unit_cost` (decimal, required)
- `total_cost` (decimal, computed) - quantity × unit_cost
- `personnel_id` (reference to Personnel) - Required if cost_type = labor
- `equipment_id` (reference to Equipment) - Required if cost_type = equipment
- `date_of_work` (date, required)

**Validation Rules:**
- If `cost_type` = labor:
  - `personnel_id` required
  - `unit` must be "hours"
  - Auto-populate `unit_cost` = personnel.hourly_rate + (personnel.hourly_rate × personnel.fringe_rate_regular) for ST
  - Auto-populate `unit_cost` = personnel.hourly_rate × 1.5 + (personnel.hourly_rate × 1.5 × personnel.fringe_rate_overtime) for OT
- If `cost_type` = equipment:
  - `equipment_id` required
  - `unit` must be "hours"
  - Auto-populate `unit_cost` = equipment.fema_hourly_rate
- If `cost_type` = contract:
  - Flag if `total_cost` > micropurchase_threshold (check for SAM.gov debarment, competition requirements)
- Benchmark validation: Query OpenFEMA PublicAssistanceFundedProjectsDetails for similar work, flag if `unit_cost` exceeds 90th percentile

**Capabilities:**
- `audit` - Track all cost changes

**Business Rules:**
- Labor costs include base pay + fringe (different rates for ST vs OT)
- Equipment costs use FEMA rate schedule (rate effective at disaster declaration)
- Materials costs validated against RS Means or OpenFEMA benchmarks
- Contract costs trigger procurement compliance checks

---

#### 9. Documentation

**Purpose:** Supporting documents attached to projects (invoices, payroll, timesheets, photos, contracts).

**Key Fields:**
- `project_worksheet_id` (reference to ProjectWorksheet, required)
- `document_type` (enum: invoice, payroll, timesheets, photos, contracts, force_account, insurance_policy, procurement, other, required)
- `file_name` (string, required)
- `file_reference` (string, required) - File storage path
- `upload_date` (date, auto_generated)
- `uploaded_by` (string, required)
- `description` (text)

**Validation Rules:**
- Category A/B projects: Require photos, force_account forms
- Category C-G projects: Require detailed cost estimates, contracts if applicable
- Large projects: Require actual cost documentation (invoices, payroll records)
- Projects with insurance: Require insurance_policy document

**Capabilities:**
- `audit` - Track document uploads, access

**Business Rules:**
- Small projects: Simplified documentation (photos, estimates)
- Large projects: Full documentation (actuals, invoices, certified payroll)
- Missing required documentation = delayed obligation or denial

---

#### 10. SpecialConsideration

**Purpose:** Auto-generated compliance flags for insurance, floodplain, historic property, environmental, procurement.

**Key Fields:**
- `project_worksheet_id` (reference to ProjectWorksheet, required)
- `consideration_type` (enum: insurance, floodplain, historic_property, environmental, procurement, required)
- `status` (enum: flagged, under_review, cleared, requires_action, required)
- `description` (text, required)
- `required_action` (text)
- `auto_generated` (boolean, default: true)

**Auto-Generation Rules:**
- **Insurance:** If linked Facility has `insurance_coverage_amount` > 0
  - Description: "Facility has insurance coverage. Coordinate with insurance carrier before claiming PA."
  - Required action: "Document insurance claim status. Insurance is primary payer."

- **Floodplain:** If linked Facility has `in_sfha` = true
  - Description: "Facility is in Special Flood Hazard Area (SFHA)."
  - Required action: "Verify flood insurance. If no flood insurance, mandatory deduction applies. EHP review required before starting permanent work."

- **Historic Property:** If linked Facility has `year_built` < (current_year - 45) or `historic_register_status` in [listed, eligible]
  - Description: "Facility is 45+ years old or listed on National Register of Historic Places."
  - Required action: "Section 106 review required. Do not start work until cleared by FEMA EHP."

- **Procurement:** If CostLineItem has `cost_type` = contract and `total_cost` > micropurchase_threshold
  - Description: "Contract exceeds micro-purchase threshold. Procurement requirements apply."
  - Required action: "Verify SAM.gov exclusion check, competition requirements per 2 CFR 200.320, required contract clauses per 2 CFR 200 Appendix II."

**Validation Rules:**
- Cannot mark `status` = cleared without documenting required action
- Insurance considerations require coordination with insurance carrier
- Floodplain considerations require EHP clearance before starting permanent work
- Historic property considerations require Section 106 clearance

**Capabilities:**
- `audit` - Track status changes
- `lifecycle` - States: flagged, under_review, cleared, requires_action

**Business Rules:**
- Insurance is primary payer; PA is secondary
- Work in floodplain without EHP clearance jeopardizes ALL funding for project
- Missing SAM.gov debarment check = audit finding, potential deobligation

---

## Data Flow & Workflow

### Pre-Disaster Readiness Workflow

```
1. Load Personnel
   ↓
   Import from HR/payroll system (CSV/API)
   → Validate names match payroll exactly
   → Calculate separate ST and OT fringe rates
   → Flag budgeted vs unbudgeted status

2. Load Equipment
   ↓
   Import from fleet management or manual entry
   → Match to FEMA equipment rate schedule
   → Generate QR tags for field scanning
   → Store FEMA cost code and hourly rate

3. Load Facilities
   ↓
   Import from asset management system
   → Auto-enrich: Query FEMA NFHL for flood zone
   → Auto-enrich: Query National Register for historic status
   → Flag facilities requiring special considerations
   → Store pre-disaster condition photos

4. Upload Policies
   ↓
   Upload policy documents (pay, procurement, travel)
   → AI scans for compliance issues (contingency clauses, discretionary language)
   → Validate procurement thresholds ≤ federal maximums
   → Store effective dates (must pre-date disasters)

5. Register MutualAidAgreements
   ↓
   Upload executed agreements (EMAC, state compacts)
   → Extract parties, resource types, cost terms
   → Link to NIMS resource types
   → Store contact information
```

**Outcome:** Jurisdiction is "disaster-ready" with all reference data pre-loaded and validated.

---

### Post-Disaster Reimbursement Workflow

```
DISASTER DECLARATION ISSUED
↓
1. Create DamageAssessment
   ↓
   Link to pre-loaded Facility
   → Inherits: GPS, flood zone, insurance, historic status
   → Capture: Damage photos, description, estimated cost
   → Auto-validate: GPS in designated disaster area?
   → Auto-generate SpecialConsiderations based on facility flags

2. Create ProjectWorksheet
   ↓
   Link to DamageAssessment (inherits facility)
   → Assign category (A-G)
   → Auto-calculate: RPA deadline (declaration + 30 days)
   → Auto-calculate: Completion deadline (Cat A/B = 6mo, C-G = 18mo)
   → Auto-calculate: Project size (< threshold = small, ≥ threshold = large)

3. Add CostLineItems
   ↓
   For each cost:
   → If labor: Link to Personnel → Auto-populate rate + fringe
   → If equipment: Link to Equipment → Auto-populate FEMA rate
   → If materials: Validate against RS Means / OpenFEMA benchmarks
   → If contract: Check SAM.gov, flag if > thresholds
   → Auto-calculate: total_cost = quantity × unit_cost

4. Upload Documentation
   ↓
   Attach required documents:
   → Photos (all projects)
   → Force account forms (labor/equipment)
   → Invoices (materials/contracts)
   → Certified payroll (large projects)
   → Insurance policies (if applicable)

5. Review SpecialConsiderations
   ↓
   For each flagged consideration:
   → Insurance: Coordinate with carrier, document insurance claim
   → Floodplain: Obtain EHP clearance before starting permanent work
   → Historic: Obtain Section 106 clearance
   → Procurement: Verify SAM.gov check, competition, required clauses
   → Mark cleared when action complete

6. Submit ProjectWorksheet
   ↓
   Approval workflow:
   → Supervisor review → Grants manager review → Submit to FEMA
   → System validates: All required docs attached? All special considerations cleared?
   → Generate submission package with full audit trail

7. Track to Obligation
   ↓
   FEMA review → Questions → Responses → Obligation
   → Track status through lifecycle
   → If denied: Appeal process with documented basis
```

---

## Reference Data Integration Strategy

The 25 external data sources described in the Pre-Event Reference Data Catalog are integrated as follows:

### Scheduled API Sync (Loaded into PostgreSQL lookup tables)

| Data Source | Sync Frequency | Purpose | Used By Entities |
|-------------|----------------|---------|------------------|
| FEMA Schedule of Equipment Rates | Annual | Equipment cost validation | Equipment, CostLineItem |
| OpenFEMA PA Funded Projects | Weekly | Cost benchmarking | CostLineItem (validation) |
| OpenFEMA Disaster Declarations | Daily | Disaster metadata, deadlines | ProjectWorksheet |
| FEMA PA Project Thresholds | Annual (Oct 1) | Small vs large project | ProjectWorksheet |
| NIMS Resource Typing (RTLT) | Quarterly | Resource type definitions | Equipment, MutualAidAgreement |
| GSA Per Diem Rates (CONUS) | Annual (Oct 1) | Travel cost validation | CostLineItem (if EMAC) |
| GSA POV Mileage Rates | Annual (Jan 1) | Mileage reimbursement | CostLineItem (if travel) |
| 2 CFR 200 Procurement Thresholds | As updated | Procurement compliance | Policy, SpecialConsideration |
| RS Means Construction Cost Data | Annual | Cost benchmarking (optional) | CostLineItem (validation) |

### On-Demand API Queries (Real-time lookup)

| Data Source | Query Trigger | Purpose | Used By Entities |
|-------------|---------------|---------|------------------|
| FEMA NFHL (Flood Zones) | Facility create/GPS update | Flood zone determination | Facility (auto-enrichment) |
| National Register of Historic Places | Facility create/year update | Historic status | Facility (auto-enrichment) |
| FEMA Designated Counties GIS | DamageAssessment GPS entry | Geo-fencing validation | DamageAssessment |
| SAM.gov Exclusions | Contract entry > $15K | Debarment check | CostLineItem, SpecialConsideration |

### Document-Based (Uploaded and parsed)

| Data Source | Upload Trigger | Purpose | Used By Entities |
|-------------|----------------|---------|------------------|
| FEMA PAPPG V5 | System setup | Policy rules (RAG index) | All (eligibility advisor) |
| 2 CFR 200 Appendix II | System setup | Required contract clauses | Policy, SpecialConsideration |
| FEMA Appeal Decisions | Monthly scrape | AI training, denial patterns | All (eligibility advisor) |

### Applicant-Provided (Readiness setup)

| Data Source | Load Method | Purpose | Used By Entities |
|-------------|-------------|---------|------------------|
| Personnel Roster | CSV import / API sync | Employee data | Personnel |
| Equipment Inventory | CSV import / photo-based AI | Equipment data | Equipment |
| Facility Inventory | CSV import / asset mgmt API | Facility data | Facility |
| Pre-Disaster Policies | Document upload + AI parse | Policy compliance | Policy |
| Fringe Benefit Rates | Guided calculator | Labor cost calculation | Personnel |
| Mutual Aid Agreements | Document upload | EMAC/SMAA data | MutualAidAgreement |

---

## Validation Strategy

### Three-Layer Validation

**Layer 1: Platform Validators (Cohesive governance rules)**
- Entity name validation (no reserved words: User, Case, Class, etc.)
- Field type validation (correct data types)
- Required field presence
- Unique constraint enforcement
- Capability conflicts
- Code location separation (apps/fema-pa/generated/)
- Referential integrity

**Layer 2: Business Logic Validators (FEMA PA domain rules)**

Implemented as custom validators in `apps/fema-pa/custom/validators/`:

1. **Budget Status Validator**
   - Rule: Budgeted employees' straight-time is ineligible for Cat A/B emergency work
   - Trigger: CostLineItem with cost_type = labor, linked Personnel has budget_status = budgeted
   - Action: Flag as warning, require justification

2. **Fringe Rate Separation Validator**
   - Rule: OT fringe rate must be < ST fringe rate
   - Trigger: Personnel create/update
   - Action: Block if fringe_rate_overtime ≥ fringe_rate_regular

3. **Deadline Calculator**
   - Rule: Cat A/B = declaration + 6mo, Cat C-G = declaration + 18mo
   - Trigger: ProjectWorksheet create/update
   - Action: Auto-calculate completion_deadline

4. **Project Size Threshold**
   - Rule: < annual threshold = small, ≥ threshold = large
   - Trigger: ProjectWorksheet create/update
   - Action: Auto-calculate project_size based on estimated_cost

5. **GPS Geo-Fencing Validator**
   - Rule: Work location must be in designated disaster area
   - Trigger: DamageAssessment create/update with gps_coordinates
   - Action: Query OpenFEMA Designated Counties GIS, set in_designated_area flag

6. **Historic Property Validator**
   - Rule: Buildings ≥45 years old require Section 106 review
   - Trigger: Facility create/update, ProjectWorksheet linked to old facility
   - Action: Auto-generate SpecialConsideration with type = historic_property

7. **Floodplain Validator**
   - Rule: Work in SFHA requires EHP clearance, insurance check
   - Trigger: Facility in_sfha = true, ProjectWorksheet linked
   - Action: Auto-generate SpecialConsideration with type = floodplain

8. **Insurance Coordination Validator**
   - Rule: Insurance is primary payer
   - Trigger: Facility has insurance_coverage_amount > 0, ProjectWorksheet linked
   - Action: Auto-generate SpecialConsideration with type = insurance

9. **Procurement Threshold Validator**
   - Rule: Contracts > micro-purchase threshold require competition, SAM.gov check
   - Trigger: CostLineItem with cost_type = contract, total_cost > Policy.micropurchase_threshold
   - Action: Auto-generate SpecialConsideration with type = procurement

10. **Policy Compliance Validator**
    - Rule: Policies must pre-date disaster, no contingency clauses
    - Trigger: Policy create/update
    - Action: AI scans policy_document for red flags, sets ai_validation_results

**Layer 3: Reference Data Validators (External API checks)**

1. **FEMA Equipment Rate Matcher**
   - Source: FEMA Schedule of Equipment Rates (lookup table)
   - Trigger: Equipment create/update
   - Action: Validate fema_cost_code exists, fema_hourly_rate matches

2. **NFHL Flood Zone Lookup**
   - Source: FEMA NFHL ArcGIS REST API
   - Trigger: Facility create/update with gps_coordinates
   - Action: Query API, populate flood_zone and in_sfha

3. **National Register Lookup**
   - Source: National Park Service API
   - Trigger: Facility create/update
   - Action: Query by GPS or year_built ≥45, populate historic_register_status

4. **SAM.gov Debarment Check**
   - Source: SAM.gov Exclusions API
   - Trigger: CostLineItem with cost_type = contract, total_cost > 15000
   - Action: Query vendor, flag if excluded

5. **OpenFEMA Cost Benchmark**
   - Source: OpenFEMA PublicAssistanceFundedProjectsDetails
   - Trigger: CostLineItem create/update
   - Action: Query similar projects (same category, disaster type, region), flag if unit_cost > 90th percentile

---

## Error Handling

### Error Classification

**Blocking Errors** (prevent save, must be fixed):
- Missing required fields
- Invalid foreign key references
- Reserved entity/field names
- Data type mismatches
- Unique constraint violations
- Fringe rate OT ≥ ST
- Procurement thresholds > federal maximums

**Warning Flags** (allow save, require review):
- Cost exceeds benchmark (>90th percentile)
- Budgeted employee claiming emergency work straight-time
- Missing documentation for project category
- Policy effective date close to disaster date (possible retroactive policy)
- GPS coordinates outside designated area (possible data entry error vs. ineligible work)

**Auto-Enrichment** (background processing):
- Flood zone lookup (query NFHL API on Facility save)
- Historic status lookup (query National Register on Facility save)
- Deadline calculation (compute on ProjectWorksheet save)
- SpecialConsideration generation (trigger on Facility/ProjectWorksheet linkage)
- Cost benchmarking (query OpenFEMA on CostLineItem save)

### User-Facing Error Messages

Examples:

```
❌ BLOCKING: "Overtime fringe rate (45%) must be less than regular-time fringe rate (40%).
Fixed benefits like health insurance don't scale with overtime hours."

⚠️ WARNING: "This equipment's claimed rate ($250/hr) exceeds the FEMA schedule rate for
Cost Code 8497 ($164/hr). Provide documentation justifying the higher rate or use FEMA rate."

⚠️ WARNING: "This facility is in a Special Flood Hazard Area (Zone AE) and has no flood
insurance. FEMA will apply a mandatory insurance deduction. Consider documenting why flood
insurance was not obtained."

✅ AUTO-ENRICHED: "Facility GPS coordinates queried against FEMA NFHL. Flood Zone: X (minimal
flood hazard). No insurance deduction required."
```

---

## Testing Strategy

### Unit Tests (per entity, per validator)

**Test Coverage:**
- Entity creation with valid data → success
- Entity creation with missing required fields → blocking error
- Entity creation with invalid references → blocking error
- Validator business rules (e.g., fringe rate separation) → blocking or warning as appropriate
- Auto-enrichment (e.g., flood zone lookup) → verify API called, fields populated

**Mocking Strategy:**
- Mock external APIs (FEMA NFHL, National Register, SAM.gov, OpenFEMA) with fixtures
- Use known test coordinates, facilities, disasters for consistent results
- Example: GPS (35.7796, -78.6382) → Raleigh, NC → Flood Zone X

**Example Unit Tests:**

```typescript
// Personnel entity
describe('Personnel', () => {
  it('blocks creation if OT fringe >= ST fringe', () => {
    const personnel = {
      employee_id: 'E001',
      full_name: 'John Doe',
      hourly_rate: 25.00,
      fringe_rate_regular: 0.40,
      fringe_rate_overtime: 0.45, // INVALID
    };
    expect(() => createPersonnel(personnel)).toThrow('OT fringe must be < ST fringe');
  });

  it('allows creation with valid fringe rates', () => {
    const personnel = {
      employee_id: 'E001',
      full_name: 'John Doe',
      hourly_rate: 25.00,
      fringe_rate_regular: 0.60,
      fringe_rate_overtime: 0.15, // VALID
    };
    expect(createPersonnel(personnel)).toHaveProperty('id');
  });
});

// Facility entity with auto-enrichment
describe('Facility', () => {
  it('auto-populates flood zone from NFHL API', async () => {
    const facility = {
      facility_id: 'F001',
      facility_name: 'City Hall',
      gps_coordinates: { lat: 35.7796, lng: -78.6382 }, // Raleigh, NC
    };
    const created = await createFacility(facility);
    expect(created.flood_zone).toBe('X'); // Mocked NFHL response
    expect(created.in_sfha).toBe(false);
  });
});
```

### Integration Tests (full workflows)

**Test Scenarios:**

1. **Pre-Event Readiness Workflow**
   - Load Personnel roster (CSV import)
   - Load Equipment inventory (match to FEMA rates)
   - Load Facilities (auto-enrich with flood zones, historic status)
   - Upload Policies (AI validation)
   - Verify all readiness data accessible for disaster response

2. **Damage Assessment to Project Submission**
   - Create DamageAssessment linked to Facility
   - Verify SpecialConsiderations auto-generated based on facility flags
   - Create ProjectWorksheet from DamageAssessment
   - Add CostLineItems (labor, equipment, materials)
   - Verify costs auto-populated from Personnel/Equipment
   - Upload required Documentation
   - Clear SpecialConsiderations
   - Submit ProjectWorksheet through approval workflow
   - Verify submission package complete

3. **Cost Validation End-to-End**
   - Create CostLineItem with labor (link to Personnel)
   - Verify unit_cost = hourly_rate + (hourly_rate × fringe_rate)
   - Create CostLineItem with equipment (link to Equipment)
   - Verify unit_cost = FEMA rate from equipment record
   - Create CostLineItem with materials
   - Verify benchmarking check against OpenFEMA data
   - Flag if cost exceeds 90th percentile

4. **Special Considerations Auto-Generation**
   - Create Facility in SFHA with no flood insurance
   - Create DamageAssessment for that Facility
   - Verify SpecialConsideration auto-created with type = floodplain, description includes insurance deduction warning
   - Create Facility built in 1960 (>45 years old)
   - Create DamageAssessment
   - Verify SpecialConsideration auto-created with type = historic_property, required_action includes Section 106 review

5. **EMAC Deployment Cost Tracking** (Future Phase)
   - Create MutualAidAgreement (EMAC)
   - Deploy Personnel and Equipment under agreement
   - Track daily costs (labor, equipment, per diem)
   - Validate against BOTH agreement terms AND FEMA PA requirements
   - Generate reimbursement claim

### Reference Data Mocks

For consistent testing without live API dependencies:

**Mock FEMA Schedule of Equipment Rates:**
```json
{
  "8497": {
    "description": "Loader, Wheel, 4 CY",
    "rate": 164.00,
    "effective_date": "2024-01-01"
  },
  "8490": {
    "description": "Excavator, Hydraulic, 48,000-54,999 lbs",
    "rate": 106.00,
    "effective_date": "2024-01-01"
  }
}
```

**Mock FEMA NFHL Response:**
```json
{
  "coordinates": { "lat": 35.7796, "lng": -78.6382 },
  "flood_zone": "X",
  "panel_number": "3720134500J",
  "effective_date": "2023-06-15"
}
```

**Mock SAM.gov Exclusions Response:**
```json
{
  "vendor_name": "ABC Construction",
  "uei": "ABC123456789",
  "excluded": false
}
```

**Mock OpenFEMA Cost Benchmark:**
```json
{
  "category": "c_roads_bridges",
  "disaster_type": "Hurricane",
  "region": "Southeast",
  "unit_cost_percentiles": {
    "50th": 125.00,
    "75th": 180.00,
    "90th": 250.00
  }
}
```

---

## Implementation Notes

### Namespace & Directory Structure

```
manifests/fema-pa/
├── Personnel.json
├── Equipment.json
├── Facility.json
├── Policy.json
├── MutualAidAgreement.json
├── ProjectWorksheet.json
├── DamageAssessment.json
├── CostLineItem.json
├── Documentation.json
└── SpecialConsideration.json

apps/fema-pa/
├── generated/
│   ├── api/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── migrations/
│   │   └── openapi/
│   └── web/
│       ├── components/
│       ├── composables/
│       ├── layouts/
│       └── router/
├── custom/
│   ├── validators/
│   │   ├── budget-status-validator.ts
│   │   ├── fringe-rate-validator.ts
│   │   ├── geo-fencing-validator.ts
│   │   ├── historic-property-validator.ts
│   │   ├── floodplain-validator.ts
│   │   └── procurement-validator.ts
│   ├── integrations/
│   │   ├── fema-nfhl-client.ts
│   │   ├── national-register-client.ts
│   │   ├── samgov-client.ts
│   │   └── openfema-client.ts
│   └── services/
│       ├── special-consideration-service.ts
│       ├── cost-validation-service.ts
│       └── deadline-calculator.ts
└── runtime/
    ├── start.ts
    ├── migrate.ts
    └── package.json
```

### Generation Commands

```bash
# Create all entity manifests first
# (AI or human creates the 10 JSON files in manifests/fema-pa/)

# Generate complete application
npm run generate:app fema-pa

# Or generate individually:
npm run generate:routes fema-pa
npm run generate:schemas fema-pa
npm run generate:migrations fema-pa
npm run generate:repositories fema-pa
npm run generate:openapi fema-pa
npm run generate:ui fema-pa

# Start development
cd apps/fema-pa
npm run up && npm run migrate && npm run dev
```

### Custom Validators Location

Custom business logic validators go in `apps/fema-pa/custom/validators/`, not in `src/` (which is platform code).

Example: `apps/fema-pa/custom/validators/fringe-rate-validator.ts`

```typescript
import type { Personnel } from '../generated/api/types';

export function validateFringeRates(personnel: Personnel): ValidationResult {
  if (personnel.fringe_rate_overtime >= personnel.fringe_rate_regular) {
    return {
      valid: false,
      error: 'Overtime fringe rate must be less than regular-time fringe rate. ' +
             'Fixed benefits like health insurance do not scale with overtime hours.'
    };
  }
  return { valid: true };
}
```

### External API Integration

External API clients go in `apps/fema-pa/custom/integrations/`.

Example: `apps/fema-pa/custom/integrations/fema-nfhl-client.ts`

```typescript
export async function queryFloodZone(lat: number, lng: number): Promise<FloodZoneResult> {
  const url = `https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query`;
  const params = {
    geometry: `${lng},${lat}`,
    geometryType: 'esriGeometryPoint',
    inSR: 4326,
    outFields: 'FLD_ZONE,ZONE_SUBTY,STATIC_BFE',
    returnGeometry: false,
    f: 'json'
  };

  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  const data = await response.json();

  if (data.features?.length > 0) {
    const feature = data.features[0];
    return {
      flood_zone: feature.attributes.FLD_ZONE,
      in_sfha: ['A', 'AE', 'AH', 'AO', 'V', 'VE'].includes(feature.attributes.FLD_ZONE)
    };
  }

  return { flood_zone: 'X', in_sfha: false }; // Default: minimal flood hazard
}
```

---

## Success Metrics

**Pre-Disaster Readiness:**
- % of jurisdictions with complete personnel rosters loaded
- % of equipment pre-matched to FEMA rates
- % of facilities with flood zone/historic status auto-enriched
- Average time to "disaster-ready" status

**During Disaster Response:**
- Time from damage assessment to initial Project Worksheet draft
- % of costs auto-populated from readiness data (vs. manual entry)
- % of GPS-validated work locations
- % of SpecialConsiderations auto-flagged vs. discovered later

**Post-Disaster Reimbursement:**
- % of Project Worksheets submitted by RPA deadline
- % of projects with complete documentation at first submission
- Reimbursement approval rate (vs. national average ~60%)
- Average time from submission to obligation
- $ value of flagged issues caught before FEMA review (avoided denials)

**Compliance:**
- % of contracts with documented SAM.gov debarment check
- % of floodplain projects with EHP clearance before work started
- % of historic property projects with Section 106 clearance
- % of premium pay claims with compliant pre-disaster policies

---

## Next Steps

1. **Create Entity Manifests**
   - Write 10 JSON manifest files in `manifests/fema-pa/`
   - Validate against platform schema
   - Run platform validators

2. **Generate Application**
   - `npm run generate:app fema-pa`
   - Review generated code
   - Verify all entities, routes, schemas, migrations created

3. **Implement Custom Validators**
   - Write business logic validators in `apps/fema-pa/custom/validators/`
   - Integrate into entity lifecycle hooks
   - Unit test each validator

4. **Integrate External APIs**
   - Implement API clients in `apps/fema-pa/custom/integrations/`
   - Mock for testing, use real APIs in production
   - Handle rate limits, errors gracefully

5. **Load Reference Data**
   - Sync FEMA equipment rates, NIMS types, OpenFEMA data into PostgreSQL
   - Create scheduled jobs for weekly/monthly updates
   - Build lookup tables with proper indexes

6. **Build Custom UI Components**
   - Pre-event setup wizards (Personnel import, Equipment matching)
   - Damage assessment mobile interface (GPS, photo capture)
   - Project Worksheet builder with cost auto-population
   - SpecialConsideration review dashboard

7. **Integration Testing**
   - Test full readiness workflow
   - Test damage → project → submission workflow
   - Test cost validation end-to-end
   - Test auto-enrichment (flood zones, historic status)

8. **Documentation & Training**
   - User guide for readiness setup
   - Field guide for damage assessment
   - Project manager guide for PW development
   - Compliance checklist reference

---

## Conclusion

This design creates a **disaster reimbursement platform that shifts the burden of compliance from post-disaster scrambling to pre-disaster preparation**. By loading personnel, equipment, facilities, and policies before disasters occur, and auto-enriching them with external reference data (flood zones, historic status, FEMA rates), the platform enables:

1. **Instant validation** during the high-stress disaster response period
2. **Auto-populated costs** from pre-loaded pay rates and equipment rates
3. **Proactive compliance flagging** before work starts (insurance, floodplain, historic property)
4. **Cost benchmarking** against OpenFEMA historical data
5. **Complete documentation** with audit trails for FEMA review

The 10 entities (5 readiness, 5 operational) leverage all 25 external data sources described in the catalog without creating manifests for each source. Instead, reference data is synced into lookup tables and accessed via validation rules and API integrations.

**The result:** Jurisdictions submit better-documented, more compliant Project Worksheets in less time, with higher approval rates and fewer denials.
