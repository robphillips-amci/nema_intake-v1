# Direct Program Processing + Survivor Dashboard — Build Spec

## Context

Read `CLAUDE-CODE-PRIMER.md` first if you haven't already. This spec builds on the existing survivor intake and eligibility assessment flow.

**Current state**: Survivor completes intake → rules engine evaluates eligibility → Recovery Roadmap shows eligible programs → every program says "Apply Now" which links to an external URL.

**Target state**: For programs the platform controls (state/county programs), "Apply Now" means the application is ALREADY DONE. The intake data IS the application. The survivor clicks once and their application is submitted, tracked, and visible on an ongoing dashboard. For federal programs (FEMA, SBA), we continue with guided handoff (external links + checklists).

This is the single most important differentiator: survivors don't fill out another form for local programs. The intake already collected everything needed.

---

## Data Model Changes

### Programs Table — Add Processing Fields

Programs need a new classification that determines what happens when a survivor clicks "Apply":

```
program.processing_type: ENUM
  - 'DIRECT'    → Platform processes the application. "Apply Now" submits instantly.
  - 'GUIDED'    → Platform cannot process. "Apply Now" shows prep checklist + external link.
  - 'REFERRAL'  → Platform refers survivor. "Apply Now" shows contact info / next steps.
```

Additional fields per program:
```
program.external_application_url    -- For GUIDED programs (e.g., DisasterAssistance.gov)
program.external_instructions       -- Text shown before redirecting to external program
program.contact_phone               -- For REFERRAL programs
program.contact_hours               -- Operating hours
program.estimated_processing_days   -- How long approval typically takes
program.requires_documentation      -- JSON array of required docs for DIRECT programs
program.max_award_amount            -- Dollar cap (if applicable)
program.funding_source              -- Where money comes from (display only)
```

### Applications Table (NEW)

When a survivor clicks "Apply Now" on a DIRECT program, an application record is created:

```sql
CREATE TABLE applications (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intake_id         UUID NOT NULL REFERENCES intakes(id),
  survivor_id       UUID NOT NULL REFERENCES survivors(id),
  program_id        UUID NOT NULL REFERENCES programs(id),
  
  -- Status tracking
  status            VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
  -- SUBMITTED → UNDER_REVIEW → APPROVED / DENIED / NEEDS_INFO → DISBURSED
  status_history    JSONB DEFAULT '[]',
  -- Array of {status, changed_at, changed_by, notes}
  
  -- Eligibility snapshot
  eligibility_result    JSONB NOT NULL,
  -- Snapshot of the rules engine output at time of application
  -- Includes which rules passed/failed and field values used
  
  -- Award tracking
  awarded_amount        DECIMAL(12,2),
  disbursed_amount      DECIMAL(12,2) DEFAULT 0,
  disbursement_date     TIMESTAMP,
  disbursement_method   VARCHAR(50),
  
  -- DOB tracking (placeholder for Layer 2)
  need_category         VARCHAR(100),
  -- e.g., 'HOUSING_REPAIR', 'PERSONAL_PROPERTY', 'RENTAL', 'EMERGENCY'
  other_assistance_received  JSONB DEFAULT '[]',
  -- Array of {source, amount, need_category, date}
  unmet_need_amount     DECIMAL(12,2),
  
  -- Documentation
  required_documents    JSONB DEFAULT '[]',
  submitted_documents   JSONB DEFAULT '[]',
  
  -- Admin
  assigned_reviewer     UUID REFERENCES users(id),
  reviewer_notes        TEXT,
  denial_reason         TEXT,
  
  -- Timestamps
  submitted_at          TIMESTAMP NOT NULL DEFAULT NOW(),
  reviewed_at           TIMESTAMP,
  approved_at           TIMESTAMP,
  denied_at             TIMESTAMP,
  created_at            TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMP NOT NULL DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(intake_id, program_id)
  -- One application per program per intake
);
```

### Guided Handoff Tracking Table (NEW)

For FEMA, SBA, and other external programs, track the survivor's self-reported status:

```sql
CREATE TABLE external_application_tracking (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intake_id         UUID NOT NULL REFERENCES intakes(id),
  survivor_id       UUID NOT NULL REFERENCES survivors(id),
  program_id        UUID NOT NULL REFERENCES programs(id),
  
  -- Self-reported by survivor
  has_applied           BOOLEAN DEFAULT FALSE,
  applied_date          DATE,
  self_reported_status  VARCHAR(100),
  -- 'NOT_STARTED', 'APPLIED', 'INSPECTION_SCHEDULED', 'APPROVED', 'DENIED', 'RECEIVED_FUNDS'
  
  -- Amounts (self-reported, used for DOB calculations)
  self_reported_award   DECIMAL(12,2),
  self_reported_received DECIMAL(12,2),
  
  -- Prep checklist completion
  checklist_items       JSONB DEFAULT '[]',
  -- Array of {item, completed, completed_at}
  
  -- Timestamps
  created_at            TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMP NOT NULL DEFAULT NOW(),
  
  UNIQUE(intake_id, program_id)
);
```

---

## API Endpoints

### Application Submission

```
POST /api/applications
Body: {
  intake_id: UUID,
  program_id: UUID
}
```

**Logic:**
1. Verify program.processing_type === 'DIRECT'
2. Verify eligibility (re-run rules engine or use cached result)
3. Create application record with status 'SUBMITTED'
4. Snapshot eligibility result into application
5. Return application with status

**This should feel instant to the survivor.** No additional form. No "are you sure?" modal. They already answered everything. Click → submitted → confirmation.

### Application Status

```
GET /api/survivors/:survivor_id/applications
```

Returns all applications (DIRECT + GUIDED tracking) for the survivor dashboard.

### External Program Tracking

```
POST /api/external-tracking
Body: {
  intake_id: UUID,
  program_id: UUID,
  has_applied: boolean,
  self_reported_status: string,
  self_reported_award: number (optional)
}
```

Lets survivors update the status of their federal/external applications.

---

## UI Changes

### Recovery Roadmap — Updated Program Cards

The program cards on the results screen need to behave differently based on processing_type:

**DIRECT Program Card (state/county programs we control):**
```
┌─────────────────────────────────────────────┐
│ $  State Disaster Assistance Grant  Eligible│
│    State Emergency Management               │
│                                              │
│  State-funded assistance for survivors who   │
│  do not qualify for federal programs.        │
│                                              │
│  Maximum Benefit:              $5,000        │
│                                              │
│  Why you qualify:                            │
│  • County included in disaster declaration   │
│  • Income verified below threshold           │
│  • Categorically eligible                    │
│                                              │
│  Your application is ready to submit.        │
│  No additional forms required.               │
│                                              │
│                      [Submit Application →]  │
└─────────────────────────────────────────────┘
```

After clicking Submit:
```
┌─────────────────────────────────────────────┐
│ ✓  State Disaster Assistance Grant Submitted│
│    State Emergency Management               │
│                                              │
│  ✅ Application submitted Feb 18, 2026       │
│  Estimated processing time: 3-5 days        │
│                                              │
│  [View Application Details]                  │
└─────────────────────────────────────────────┘
```

**GUIDED Program Card (FEMA, SBA — we can't process):**
```
┌─────────────────────────────────────────────┐
│ $  FEMA Individual Assistance      Eligible │
│    Federal Emergency Management Agency      │
│                                              │
│  Federal grants for housing repair, rental   │
│  assistance, and personal property.          │
│                                              │
│  Maximum Benefit:              ~$43,000      │
│                                              │
│  Why you qualify:                            │
│  • County included in federal IA declaration │
│  • Home damage verified                      │
│  • Primary residence confirmed               │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ 📋 Before You Apply to FEMA           │  │
│  │                                        │  │
│  │ You'll need:                           │  │
│  │ ✓ Social Security Number               │  │
│  │ ✓ Pre-disaster address (we have this)  │  │
│  │ ✓ Current address (we have this)       │  │
│  │ ✓ Insurance info (we have this)        │  │
│  │ ○ Bank account for direct deposit      │  │
│  │                                        │  │
│  │ Tip: FEMA will schedule a home         │  │
│  │ inspection. Be home and have your      │  │
│  │ ID ready.                              │  │
│  └────────────────────────────────────────┘  │
│                                              │
│         [Apply at DisasterAssistance.gov →]  │
│                                              │
│  Already applied? [Update Your Status]       │
└─────────────────────────────────────────────┘
```

**REFERRAL Program Card (Crisis Counseling, Legal Services, etc.):**
```
┌─────────────────────────────────────────────┐
│ $  Crisis Counseling Program       Eligible │
│    SAMHSA / State                           │
│                                              │
│  Free counseling to help you cope with      │
│  stress and trauma from the disaster.       │
│                                              │
│  No application needed. Call anytime:       │
│  📞 800-985-5990 (Disaster Distress)        │
│  Hours: 24/7, multilingual                  │
│                                              │
│  ℹ️ No cost. No citizenship requirement.     │
│  Confidential.                              │
└─────────────────────────────────────────────┘
```

---

### Survivor Dashboard (NEW PAGE)

After intake + initial applications, survivors return to a dashboard. This is the ongoing home base for their recovery.

**Route:** `/dashboard` (requires authentication — magic link via email or SMS)

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│ NEMA Disaster Assistance          Welcome, Maria    │
│                                    [Update Info]     │
├─────────────────────────────────────────────────────┤
│                                                      │
│ YOUR RECOVERY SUMMARY                                │
│ ┌───────────┐ ┌───────────┐ ┌───────────┐          │
│ │ $2,500    │ │ $35,000   │ │ 4 of 9    │          │
│ │ Received  │ │ Pending   │ │ Applied   │          │
│ └───────────┘ └───────────┘ └───────────┘          │
│                                                      │
│ YOUR APPLICATIONS                                    │
│                                                      │
│ ┌─ LOCAL PROGRAMS (processed here) ──────────────┐  │
│ │                                                 │  │
│ │ 🟢 State Disaster Assistance Grant              │  │
│ │    Status: APPROVED                             │  │
│ │    Awarded: $5,000                              │  │
│ │    Disbursed: $5,000 on Feb 20                  │  │
│ │    [View Details]                               │  │
│ │                                                 │  │
│ │ 🟡 County Emergency Relief Fund                 │  │
│ │    Status: UNDER REVIEW                         │  │
│ │    Submitted: Feb 18                            │  │
│ │    Estimated decision: Feb 23                   │  │
│ │    [View Details]                               │  │
│ │                                                 │  │
│ │ ⚪ Community Foundation Grant                   │  │
│ │    Status: NOT YET APPLIED                      │  │
│ │    You're eligible — [Submit Application]       │  │
│ │                                                 │  │
│ └─────────────────────────────────────────────────┘  │
│                                                      │
│ ┌─ FEDERAL PROGRAMS (apply externally) ──────────┐  │
│ │                                                 │  │
│ │ 🟡 FEMA Individual Assistance                   │  │
│ │    Your status: INSPECTION SCHEDULED            │  │
│ │    Inspector visit: Feb 22, 10am-2pm            │  │
│ │    [Update Status ▼]                            │  │
│ │                                                 │  │
│ │ ⚪ SBA Disaster Loan                            │  │
│ │    Your status: NOT YET APPLIED                 │  │
│ │    [Start SBA Application →]                    │  │
│ │    ℹ️ SBA deadline: April 15, 2026               │  │
│ │                                                 │  │
│ └─────────────────────────────────────────────────┘  │
│                                                      │
│ ┌─ SERVICES (no application needed) ─────────────┐  │
│ │                                                 │  │
│ │ 📞 Crisis Counseling: 800-985-5990              │  │
│ │ 📞 Disaster Legal Services: 800-555-0199        │  │
│ │ 📞 Case Management: 800-621-3362                │  │
│ │                                                 │  │
│ └─────────────────────────────────────────────────┘  │
│                                                      │
│ TIMELINE                                             │
│ ┌─────────────────────────────────────────────────┐  │
│ │ Feb 18  Intake completed. 9 programs identified │  │
│ │ Feb 18  State Grant application submitted       │  │
│ │ Feb 18  County Relief application submitted     │  │
│ │ Feb 19  FEMA application started (self-reported)│  │
│ │ Feb 20  State Grant APPROVED — $5,000           │  │
│ │ Feb 20  $5,000 disbursed via direct deposit     │  │
│ │ Feb 22  FEMA inspection scheduled               │  │
│ └─────────────────────────────────────────────────┘  │
│                                                      │
│ Something changed? Situation got worse?               │
│ [Update My Information]                              │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**Dashboard Sections:**

1. **Recovery Summary** — Three key numbers: total received, total pending, applications submitted out of eligible programs. These update in real time as statuses change.

2. **Local Programs** — Applications the platform processes directly. Show real status from our database. Survivors can see exactly where they are in the pipeline. Unapplied eligible programs show a "Submit Application" button (same one-click flow).

3. **Federal Programs** — Self-reported tracking. Survivor updates their own status via dropdown ("Applied", "Inspection Scheduled", "Approved", "Denied", "Received Funds"). We store this for DOB tracking later. Show deadlines prominently.

4. **Services** — No application needed. Just contact info. Always visible.

5. **Timeline** — Chronological log of everything that's happened. Every status change, every application, every disbursement. This gives the survivor a sense of progress and a record they can reference.

6. **Update Info** — If circumstances change (home damage gets worse, loses job after initial intake, insurance claim settles), survivor can update their information and the rules engine re-evaluates eligibility. May unlock new programs.

---

## Authentication

Survivors need to return to their dashboard without creating a traditional account (no password).

**Magic Link Authentication:**
1. During intake, we collect email and/or phone
2. To access dashboard, survivor enters email or phone
3. We send a 6-digit code via email or SMS
4. Code is valid for 15 minutes
5. Session lasts 30 days on the device

**No passwords. No usernames. No account creation flow.**

Survivors in crisis will not remember a password they created while sitting in a shelter. Magic link gets them back to their dashboard from any device.

```sql
CREATE TABLE auth_codes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survivor_id   UUID NOT NULL REFERENCES survivors(id),
  code          VARCHAR(6) NOT NULL,
  delivery_method VARCHAR(10) NOT NULL, -- 'email' or 'sms'
  delivered_to  VARCHAR(255) NOT NULL,
  expires_at    TIMESTAMP NOT NULL,
  used_at       TIMESTAMP,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survivor_id   UUID NOT NULL REFERENCES survivors(id),
  token         VARCHAR(255) NOT NULL UNIQUE,
  expires_at    TIMESTAMP NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## Application State Machine

Applications for DIRECT programs follow this state machine:

```
                    ┌─────────────┐
                    │  SUBMITTED  │ ← Survivor clicks "Submit Application"
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
               ┌────│ UNDER_REVIEW│────┐
               │    └──────┬──────┘    │
               │           │           │
        ┌──────▼──────┐    │    ┌──────▼──────┐
        │  NEEDS_INFO │    │    │   DENIED    │
        │  (missing   │    │    │  (with      │
        │   docs)     │    │    │   reason)   │
        └──────┬──────┘    │    └─────────────┘
               │           │
               └─────┬─────┘
                     │
              ┌──────▼──────┐
              │   APPROVED  │
              └──────┬──────┘
                     │
              ┌──────▼──────┐
              │  DISBURSED  │ ← Funds sent to survivor
              └─────────────┘
```

Every status transition logs to `status_history` JSONB array:
```json
{
  "status": "APPROVED",
  "changed_at": "2026-02-20T14:30:00Z",
  "changed_by": "case_worker_uuid",
  "notes": "All documentation verified. Award: $5,000."
}
```

---

## Implementation Priority

1. **Applications table + API** — Create, read, update applications
2. **Recovery Roadmap card updates** — Different behavior per processing_type
3. **One-click submit for DIRECT programs** — The key UX moment
4. **Post-submit confirmation** — Immediate visual feedback on the Roadmap
5. **Survivor authentication** — Magic link flow
6. **Dashboard page** — Full layout with all sections
7. **Self-reported tracking for GUIDED programs** — Status dropdown updates
8. **Timeline** — Chronological activity log
9. **Re-evaluation trigger** — "Update My Information" reruns rules engine

---

## Demo Data

For demo purposes, seed the database with a realistic scenario:

**Disaster:** Hurricane Example, declared Feb 15, 2026
**Declared counties:** East Baton Rouge Parish, Ascension Parish

**Programs (DIRECT — we process):**
- State Disaster Assistance Grant ($5,000 max, ≤200% FPL)
- County Emergency Relief Fund ($2,500 max, displaced residents)
- Community Foundation Disaster Grant ($3,000 max, homeowners with major damage)

**Programs (GUIDED — external):**
- FEMA Individual Assistance (link to DisasterAssistance.gov)
- SBA Disaster Loan (link to DisasterLoanAssistance.sba.gov)

**Programs (REFERRAL):**
- Red Cross Financial Assistance (Red Cross initiates contact)
- Crisis Counseling Program (phone number)
- Disaster Legal Services (phone number)
- Disaster Case Management (phone number)

**Demo survivor:** Maria Garcia, homeowner, major damage, displaced, income $35K, household of 3. Qualifies for 9 programs. Has submitted 2 DIRECT applications, applied to FEMA (self-reported), not yet applied to SBA.
