# Cohesive Platforms: Unified Survivor Intake System — Primer for Claude Code

## What We're Building

A unified disaster assistance intake system that replaces the fragmented, program-by-program application process survivors currently endure after a disaster. Instead of applying separately to FEMA, SBA, Red Cross, state programs, county programs, and nonprofits — each with their own forms, portals, eligibility rules, and timelines — a survivor answers one set of questions and the platform determines eligibility across ALL available programs simultaneously.

This is not a concept or mockup. We already built and deployed a version for BRCA (Baton Rouge Community Alliance) that calculates eligibility across 16 programs and 43 rules through a single intake. We're now building the production-grade, multi-jurisdictional version.

## Why This Matters

After a disaster, a typical survivor faces:

- **FEMA Individual Assistance**: Apply at DisasterAssistance.gov or call 800-621-3362. Wait for inspector. Get a letter weeks later.
- **SBA Disaster Loans**: Separate application at DisasterLoanAssistance.sba.gov. Credit check. Weeks to months.
- **Red Cross**: They contact you (maybe). Separate damage assessment. Different eligibility criteria.
- **State programs**: If they exist, separate application, separate portal, separate eligibility.
- **County programs**: Same — separate everything.
- **Nonprofits/VOADs**: Dozens of organizations, each with own intake. Many survivors never find them.

A survivor with a destroyed home might qualify for 8-12 programs across 5+ agencies. Today, they apply to each one separately, answering overlapping questions repeatedly, with no coordination between programs. Many eligible survivors never apply to programs they qualify for because they don't know they exist.

**The core insight**: 70-80% of the questions across all these programs are identical (name, address, household members, damage description, insurance info). The remaining 20-30% are program-specific but can be asked conditionally based on what makes the survivor potentially eligible.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    SURVIVOR INTAKE UI                        │
│  Wizard-style, one question at a time, mobile-first         │
│  ~25-35 questions depending on situation                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   UNIFIED DATA MODEL                         │
│  Single set of answers stored once                           │
│  48 possible fields, most conditionally shown                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    RULES ENGINE                               │
│  Evaluates ALL programs simultaneously against answers       │
│  ~90+ rules across 20+ programs                              │
│  Returns: ELIGIBLE / INELIGIBLE / NEEDS_INFO per program     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              DUPLICATION OF BENEFITS (DOB)                    │
│  Tracks assistance across all sources                        │
│  Calculates unmet need per category                          │
│  Required by Stafford Act (42 U.S.C. §5155)                 │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  RESULTS / ROUTING                            │
│  "Recovery Roadmap" — prioritized action plan                │
│  Direct submission for programs we control (state/county)    │
│  Guided handoff for programs we don't (FEMA, SBA)            │
│  Ongoing dashboard tracking all applications                 │
└─────────────────────────────────────────────────────────────┘
```

## Key Domain Concepts

### Programs vs. Agencies

A single agency often administers multiple programs with different eligibility rules:

- **FEMA IHP** alone has 12+ sub-programs: Critical Needs, Displacement, Lodging Reimbursement, Initial Rental, Continued Rental, Home Repair, Home Replacement, Accessibility, Private Road/Bridge, Personal Property, Transportation, Child Care, Medical/Dental, Funeral, Clean & Sanitize, Miscellaneous Items
- **SBA** has Home Loans and Personal Property Loans (different max amounts, same credit check)
- **Red Cross** has its own damage-based financial assistance (independent of FEMA)

The rules engine evaluates eligibility at the **program** level, not the agency level.

### Duplication of Benefits (DOB)

This is legally critical. The Stafford Act (federal disaster law) prohibits a survivor from receiving assistance from multiple programs for the **same need**. For example:

- If insurance pays $50K for home repair and FEMA awards $30K for home repair, the survivor must return the $30K (or FEMA reduces the award).
- If FEMA gives $5K for personal property and a state program gives $3K for personal property, the state must verify the FEMA amount and only cover the gap.

**Exception**: Red Cross assistance is charitable and does NOT trigger DOB. It does not reduce or get reduced by any other program.

The platform must track all assistance received across all programs and calculate unmet need. This is where most state programs struggle — they end up with spreadsheets trying to reconcile who got what from whom.

### Programs We Control vs. Programs We Don't

**Programs we process directly** (state/county programs configured in the platform):
- Survivor clicks "Apply Now"
- Data is submitted through our system
- We track status, disbursement, DOB

**Programs we guide survivors to** (federal programs like FEMA, SBA):
- We CANNOT submit to FEMA on the survivor's behalf (FEMA requires direct application at DisasterAssistance.gov)
- We CAN pre-screen eligibility, tell them what they'll likely qualify for, and prepare them with checklists
- We CAN track self-reported status updates from the survivor

This is a crucial architectural distinction. The platform is the **system of record for local programs** and the **intelligent routing layer for federal programs**.

### Configurable per Jurisdiction

Every deployment is customized for a specific disaster in a specific jurisdiction:

- Which disaster (hurricane, flood, wildfire, tornado)
- Which counties/parishes are declared
- Which federal programs are activated (not all are activated for every disaster)
- Which state programs exist (varies wildly by state)
- Which county/local programs are available
- Which nonprofits are operating in the area

The rules engine and intake must be **configurable** — not hardcoded to any specific disaster or jurisdiction. The BRCA deployment had 16 programs and 43 rules for 2 counties in Louisiana. A Florida deployment might have 25 programs across 15 counties. The architecture must handle both.

## The Three Files You Have

### 1. `eligibility-rules-engine.json`

Machine-readable rules for every major program. Structure:

- **Universal rules** (U-001 through U-007): Gate all federal programs. If any fails, survivor is ineligible for that tier.
- **Program-specific rules**: Each program has its own rule set that runs only if universal rules pass.
- **DOB rules**: Cross-program checks that run after individual eligibility is determined.
- **State program template**: Configurable rules with placeholder values that get set per deployment.

Each rule has:
- `field`: Which intake field it evaluates
- `operator`: How to evaluate (EQUALS, IN, LESS_THAN, etc.)
- `value`: What to compare against
- `result_if_fail`: What happens if the rule fails (INELIGIBLE, NEEDS_INFO, WARN)
- `maps_to`: Which intake fields feed this rule

### 2. `unified-intake-field-mapping.json`

Maps every intake question to the programs and rules it feeds. Structure:

- **8 sections** organized around the survivor's experience (About You, Your Household, Your Home, What Happened, Other Needs, Insurance, Income, Payment)
- **48 fields** total, ~22 always collected, ~26 conditional
- **Branching logic**: Show/hide questions based on prior answers
- **Auto-calculated fields**: Derived from other answers (household size, income as % FPL, etc.)
- **`maps_to_rules`**: Links each field to the rule IDs in the rules engine

### 3. `survivor-intake-ux-spec.md`

UI/UX specification for the survivor-facing intake:

- **Wizard pattern**: One question at a time on mobile, grouped on desktop
- **Sensitive question patterns**: Specific designs for citizenship, income, death questions
- **Recovery Roadmap**: The results screen that transforms eligibility into a prioritized action plan
- **Post-application dashboard**: Ongoing tracking of all applications
- **White-label configuration**: County/state branding, language, program selection

## Tech Stack

- **Frontend**: Vue 3, TypeScript, Tailwind CSS
- **Backend**: Node.js, TypeScript
- **Database**: PostgreSQL 16
- **Deployment**: Render.com
- **Design**: Mobile-first, offline-capable (service worker for areas with bad connectivity after disaster)

## What to Build

### Phase 1: Rules Engine + Data Model
- PostgreSQL schema for intake data, programs, rules, and eligibility results
- Rules engine service that evaluates all rules against intake data and returns per-program eligibility
- DOB tracking model
- API endpoints for submitting intake data and retrieving eligibility results

### Phase 2: Survivor Intake UI
- Wizard-style intake flow per the UX spec
- Progressive disclosure / conditional fields per the field mapping
- Auto-save, resume capability
- Results screen ("Recovery Roadmap")

### Phase 3: Admin / Configuration UI
- Add/configure programs per jurisdiction
- Define eligibility rules per program
- Configure disaster events and declared areas
- White-label branding

### Phase 4: Survivor Dashboard + Case Tracking
- Post-intake status tracking
- DOB reconciliation across programs
- Notifications / updates
- Case manager view

## Important Design Principles

1. **Rules are data, not code.** Program eligibility rules must be configurable through data (database/JSON), not hardcoded in application logic. New programs or rule changes should never require a code deployment.

2. **Collect once, use everywhere.** Every piece of information is collected exactly once from the survivor and mapped to every program that needs it.

3. **Survivor experience first, org chart second.** The intake sections are organized around the survivor's life ("Your Home", "What Happened"), not around agencies or programs. Programs are invisible until the results screen.

4. **Show your work.** When a survivor is ineligible for a program, tell them why. When they're eligible, tell them what to do next. Transparency builds trust.

5. **Speed matters.** Survivors need help in hours and days, not weeks. The platform should be deployable to a new jurisdiction within days, not months. This means the configuration layer must be lightweight and the rules engine must be flexible.

6. **DOB from day one.** Duplication of Benefits compliance is not a bolt-on. It's foundational to the data model. Every dollar of assistance must be trackable by need category across all sources.

7. **Offline-first for disaster context.** After a disaster, cellular and internet infrastructure is often degraded. The intake should work offline on a phone and sync when connectivity returns. Local government staff at shelters/DRCs may be running intake on tablets with spotty WiFi.
