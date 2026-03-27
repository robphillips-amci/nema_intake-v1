# Unified Survivor Intake: UI/UX Specification

## Design Philosophy

**The survivor is in crisis. Every design decision must reduce cognitive load.**

The person filling out this form may have lost their home hours ago. They may be sitting in a shelter, on their phone, with a screaming child. They may be elderly, have limited English, or be applying for government assistance for the first time.

### Core Principles
1. **One question at a time** — wizard/stepper pattern, not a giant form
2. **Plain language** — no acronyms, no government jargon, no program names until results
3. **Progressive disclosure** — only show questions that matter based on prior answers
4. **Reassurance at every step** — "This won't disqualify you" messaging where income/citizenship questions cause anxiety
5. **Mobile-first** — most survivors will use a phone, possibly with bad connectivity
6. **Save & resume** — survivors may be interrupted; never lose progress
7. **Multilingual** — English and Spanish minimum, expandable

---

## Intake Flow Architecture

```
┌─────────────────────────────────────────────────────┐
│                   WELCOME SCREEN                     │
│  "We'll help you find every program you qualify     │
│   for. This takes about 10 minutes."                │
│                                                      │
│   [Get Started]     [Español]     [Resume Saved]    │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│              SECTION 1: ABOUT YOU                    │
│  Name, DOB, Contact, Citizenship, SSN               │
│  (5-7 questions, ~2 min)                            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│            SECTION 2: YOUR HOUSEHOLD                 │
│  Who lives with you, ages, disabilities              │
│  (2-5 questions, ~2 min)                            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│              SECTION 3: YOUR HOME                    │
│  Address, own/rent, displaced?                       │
│  (4-6 questions, ~2 min)                            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│           SECTION 4: WHAT HAPPENED                   │
│  Damage level, habitability, specific losses         │
│  (4-8 questions, ~2 min)                            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│            SECTION 5: OTHER NEEDS                    │
│  Employment, medical, childcare, legal, emotional    │
│  (3-8 questions depending on branching, ~2 min)     │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│             SECTION 6: INSURANCE                     │
│  What coverage, claims filed, settlements            │
│  (3-8 questions, ~2 min)                            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│              SECTION 7: INCOME                       │
│  Household income (with reassurance messaging)       │
│  (1-2 questions, ~30 sec)                           │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│          ★ RESULTS: YOUR RECOVERY ROADMAP ★          │
│                                                      │
│  Real-time eligibility results across ALL programs   │
│  Personalized next steps for each                    │
│  Priority order / what to do first                   │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│             APPLY TO LOCAL PROGRAMS                   │
│  (Direct submission for state/county programs        │
│   the platform controls)                             │
│                                                      │
│  GUIDED HANDOFF TO FEDERAL PROGRAMS                  │
│  (Pre-populated checklists, direct links,            │
│   "here's what they'll ask" prep)                    │
└─────────────────────────────────────────────────────┘
```

---

## Screen-by-Screen Specifications

### Welcome Screen

**Layout:** Full screen, calming visual (not stock disaster photo), county/state branding

**Content:**
```
[County/State Logo]

We're here to help.

This tool will help you find every disaster assistance 
program you may qualify for — federal, state, county, 
and nonprofit — in one place.

It takes about 10 minutes. Your answers are saved 
automatically so you can come back anytime.

You'll need:
• Your address before the disaster
• Basic info about your household  
• Your insurance information (if you have any)

[Get Started →]

Already started? [Resume Your Application]

[Español] [Other Languages ▼]
```

**Design Notes:**
- Large touch targets (minimum 48px)
- High contrast text
- No login required to start (create account at save point)
- Disaster name/event shown in header for context

---

### Question Screens (Wizard Pattern)

**Layout:** One question per screen on mobile. Group 2-3 related questions on desktop/tablet.

**Standard Question Screen Template:**
```
┌─────────────────────────────────────────┐
│ ← Back                    Step 3 of 8   │
│ ■■■□□□□□ ──────────────── progress bar  │
│                                          │
│ Your Home                                │
│                                          │
│ Do you own or rent the home where you    │
│ were living when the disaster happened?  │
│                                          │
│  ┌─────────────────────────────────┐     │
│  │  ○  I own this home             │     │
│  │     (with or without mortgage)  │     │
│  └─────────────────────────────────┘     │
│  ┌─────────────────────────────────┐     │
│  │  ○  I rent or lease             │     │
│  └─────────────────────────────────┘     │
│  ┌─────────────────────────────────┐     │
│  │  ○  Other                       │     │
│  │     (staying with someone,      │     │
│  │      non-traditional housing)   │     │
│  └─────────────────────────────────┘     │
│                                          │
│ ℹ️ Why we ask: This determines which     │
│ housing programs you may qualify for.    │
│ Both owners and renters can receive      │
│ assistance.                              │
│                                          │
│              [Continue →]                │
│                                          │
│ Your progress is saved automatically.    │
└─────────────────────────────────────────┘
```

**Design Patterns:**
- **Large radio buttons / cards** — not tiny circles
- **"Why we ask" expandable** — builds trust, reduces anxiety
- **Auto-save on every answer** — never lose progress
- **Back button always available** — change any prior answer
- **Progress bar** — shows section, not individual questions (reduces overwhelm)
- **Section headers** — "Your Home", "What Happened", not "Section 4"

---

### Sensitive Question Patterns

**Citizenship Question:**
```
┌─────────────────────────────────────────┐
│                                          │
│ What is your citizenship or immigration  │
│ status?                                  │
│                                          │
│  ○  U.S. Citizen                         │
│  ○  Lawful Permanent Resident            │
│  ○  Other qualified immigration status   │
│  ○  I'd rather not answer                │
│                                          │
│ ⓘ Important: Your answer is private and  │
│ only used to determine program           │
│ eligibility. Some programs like Red Cross │
│ assistance and crisis counseling are      │
│ available regardless of immigration       │
│ status. You will NOT be reported to any   │
│ immigration authority.                    │
│                                          │
└─────────────────────────────────────────┘
```

**Income Question:**
```
┌─────────────────────────────────────────┐
│                                          │
│ What is your approximate household       │
│ income per year, before taxes?           │
│                                          │
│  $ [_______________]  per year           │
│                                          │
│  □ I'm not sure / prefer to estimate:   │
│    ○  Under $25,000                      │
│    ○  $25,000 - $50,000                  │
│    ○  $50,000 - $75,000                  │
│    ○  $75,000 - $100,000                 │
│    ○  Over $100,000                      │
│                                          │
│ ⓘ Income does NOT disqualify you from    │
│ most disaster assistance. We ask because │
│ a few specific programs (like continued  │
│ housing assistance and legal services)   │
│ consider income as one factor.           │
│                                          │
└─────────────────────────────────────────┘
```

**Death in Household:**
```
┌─────────────────────────────────────────┐
│                                          │
│ We're sorry to ask this difficult        │
│ question.                                │
│                                          │
│ Did anyone in your household pass away   │
│ as a result of the disaster?             │
│                                          │
│  ○  Yes                                  │
│  ○  No                                   │
│  ○  I'd rather not answer right now      │
│                                          │
│ ⓘ FEMA provides funeral assistance for   │
│ disaster-related deaths. You can also    │
│ come back to answer this later.          │
│                                          │
│ If you need someone to talk to:          │
│ Crisis Helpline: 800-985-5990            │
│                                          │
└─────────────────────────────────────────┘
```

---

### Results Screen: "Your Recovery Roadmap"

This is the most important screen. It transforms the bureaucratic maze into a personalized action plan.

**Layout:**
```
┌─────────────────────────────────────────┐
│                                          │
│ ★ Your Recovery Roadmap                  │
│                                          │
│ Based on what you told us, here's what   │
│ you may qualify for:                     │
│                                          │
│ ┌─ DO FIRST ────────────────────────┐   │
│ │                                    │   │
│ │ ✅ Emergency Funds (FEMA)          │   │
│ │    Up to $750 for immediate needs  │   │
│ │    → Apply at DisasterAssistance   │   │
│ │      .gov [Open →]                 │   │
│ │                                    │   │
│ │ ✅ [County] Emergency Relief       │   │
│ │    Up to $2,500 for groceries,     │   │
│ │    medicine, temporary housing     │   │
│ │    → [Apply Now] (through this     │   │
│ │      system)                       │   │
│ │                                    │   │
│ └────────────────────────────────────┘   │
│                                          │
│ ┌─ THIS WEEK ───────────────────────┐   │
│ │                                    │   │
│ │ ✅ Temporary Housing (FEMA)        │   │
│ │    Rent assistance while your      │   │
│ │    home is repaired                │   │
│ │    → Included in FEMA application  │   │
│ │                                    │   │
│ │ ✅ Home Repair Funds (FEMA)        │   │
│ │    Up to ~$43,000 for repairs      │   │
│ │    → Included in FEMA application  │   │
│ │                                    │   │
│ │ ✅ Personal Property (FEMA)        │   │
│ │    Replace damaged belongings      │   │
│ │    → Included in FEMA application  │   │
│ │                                    │   │
│ │ 🔶 Red Cross Financial Aid         │   │
│ │    Likely eligible based on damage │   │
│ │    → Red Cross will contact you    │   │
│ │    ℹ️ Does not affect FEMA amount   │   │
│ │                                    │   │
│ └────────────────────────────────────┘   │
│                                          │
│ ┌─ ALSO AVAILABLE ──────────────────┐   │
│ │                                    │   │
│ │ ✅ Low-Interest Repair Loan (SBA)  │   │
│ │    Up to $500,000 at <4% interest  │   │
│ │    → Apply at DisasterLoan.sba.gov │   │
│ │    ℹ️ This is a loan, not a grant   │   │
│ │                                    │   │
│ │ ✅ Free Legal Help                  │   │
│ │    Insurance disputes, FEMA        │   │
│ │    appeals, landlord issues        │   │
│ │    → Call [local DLS number]       │   │
│ │                                    │   │
│ │ ✅ Free Crisis Counseling           │   │
│ │    Stress, anxiety, trauma support │   │
│ │    → Call 800-985-5990             │   │
│ │                                    │   │
│ │ ✅ Disaster Case Manager            │   │
│ │    Free help navigating recovery   │   │
│ │    → Call FEMA: 800-621-3362       │   │
│ │                                    │   │
│ └────────────────────────────────────┘   │
│                                          │
│ ┌─ NOT ELIGIBLE ────────────────────┐   │
│ │                                    │   │
│ │ ❌ Unemployment Assistance          │   │
│ │    Because: You didn't lose your   │   │
│ │    job from the disaster           │   │
│ │    ℹ️ If this changes, update your  │   │
│ │    application                     │   │
│ │                                    │   │
│ └────────────────────────────────────┘   │
│                                          │
│ ┌─────────────────────────────────────┐  │
│ │ 📋 FEMA Application Prep Checklist  │  │
│ │                                     │  │
│ │ When you apply at FEMA, you'll need:│  │
│ │ ✓ SSN (you provided: ***-**-1234)   │  │
│ │ ✓ Address (pre-filled from above)   │  │
│ │ ✓ Insurance info                    │  │
│ │ ○ Bank account (for direct deposit) │  │
│ │ ○ Insurance settlement letter       │  │
│ │   (when you receive it)             │  │
│ │                                     │  │
│ │ [Open FEMA Application →]           │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ [Save My Roadmap]  [Print]  [Email Me]   │
│                                          │
│ We'll track your applications and let    │
│ you know if new programs become           │
│ available. Check back anytime.           │
│                                          │
└─────────────────────────────────────────┘
```

**Results Design Notes:**
- **Priority grouping** (Do First / This Week / Also Available) — not just a list
- **Plain language descriptions** — not program acronyms
- **Two types of actions**: "Apply Now" (local programs processed in-system) vs. "Open →" (guided handoff to federal)
- **Green checkmarks** for eligible, yellow diamonds for likely/pending, red X for ineligible with explanation
- **"Does not affect FEMA"** callout on Red Cross — survivors worry about this
- **FEMA prep checklist** — reduces the burden of the FEMA application by pre-organizing what they'll need
- **Save/Print/Email** — survivors need to reference this later

---

## Survivor Dashboard (Post-Application)

After initial intake, survivors return to a dashboard tracking all their applications:

```
┌─────────────────────────────────────────┐
│ Welcome back, Maria                      │
│ Last updated: Feb 17, 2026               │
│                                          │
│ YOUR APPLICATIONS                        │
│                                          │
│ ┌─────────────────────────────────────┐  │
│ │ 🟢 [County] Emergency Relief        │  │
│ │    Status: APPROVED                  │  │
│ │    Amount: $2,500                    │  │
│ │    Paid: Feb 15                      │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ ┌─────────────────────────────────────┐  │
│ │ 🟡 FEMA Individual Assistance       │  │
│ │    Status: INSPECTION SCHEDULED     │  │
│ │    Inspector visit: Feb 19, 10am    │  │
│ │    ℹ️ Be home. Have your ID ready.   │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ ┌─────────────────────────────────────┐  │
│ │ ⚪ SBA Disaster Loan               │  │
│ │    Status: NOT YET APPLIED          │  │
│ │    [Start SBA Application →]        │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ ┌─────────────────────────────────────┐  │
│ │ 🟡 Red Cross Financial Aid          │  │
│ │    Status: PENDING CONTACT          │  │
│ │    Red Cross is reviewing damage    │  │
│ │    data. They'll contact you.       │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ ASSISTANCE RECEIVED                      │
│ ┌─────────────────────────────────────┐  │
│ │ Total received so far:  $2,500      │  │
│ │ Pending:                ~$35,000    │  │
│ │ (estimated)                         │  │
│ └─────────────────────────────────────┘  │
│                                          │
│ [Update My Information]                  │
│ [Something Changed? Tell Us]             │
│                                          │
└─────────────────────────────────────────┘
```

---

## Technical Specifications

### Mobile-First Responsive
- **Primary target:** iPhone SE (375px width) — smallest common phone
- **Touch targets:** Minimum 48x48px per WCAG
- **Font size:** Minimum 16px body text (prevents iOS zoom on input focus)
- **Offline capability:** Service worker caches form state; syncs when connected

### Accessibility (WCAG 2.1 AA)
- All form elements have associated labels
- Error messages reference specific fields
- Color is never the only indicator (icons + text)
- Screen reader tested
- Keyboard navigable
- Focus management on section transitions

### Performance
- First Contentful Paint: < 2 seconds on 3G
- Form saves to local storage on every interaction
- Syncs to server when connection available
- Zero data loss on browser crash/close

### Multilingual Architecture
- All strings in i18n resource files
- RTL support for Arabic
- Language selector persistent across sessions
- Professional translation (not machine) for legal/sensitive content

### Privacy & Security
- SSN and bank data encrypted at rest and in transit
- Session timeout with save
- No PII in URL parameters
- No PII in analytics/logging
- Clear data retention policy displayed

---

## State/County Configuration Points

The UI is designed to be white-labeled per jurisdiction:

| Element | Configurable |
|---------|-------------|
| Logo/branding | Yes — county/state logo, colors |
| Disaster event name | Yes — "Hurricane [Name]" / "[County] Flooding" |
| Local programs | Yes — add/remove programs with eligibility rules |
| Federal programs shown | Yes — toggle based on declaration type |
| Languages | Yes — add additional languages |
| Contact info | Yes — local phone numbers, DRC addresses |
| Welcome message | Yes — governor/county executive message |
| Results grouping | Yes — reorder priority based on local program availability |

---

## Key UX Decisions and Rationale

### Why wizard (one question at a time) vs. long form?
Research on government form completion rates shows 40-60% abandonment on long forms. Wizard pattern with progress bar increases completion by 20-30%. For a population in crisis, cognitive load reduction is critical.

### Why no login required to start?
Creating an account is a barrier. Let survivors start immediately. Prompt for account creation only when they want to save/resume or view results. Use magic link (email/SMS code) rather than password.

### Why show ineligible programs?
Transparency builds trust. Showing "you're not eligible for X because Y" prevents survivors from wasting time applying elsewhere. It also makes the "you ARE eligible for Z" results more credible.

### Why separate "Apply Now" from "Open →"?
For programs the platform processes directly (state/county), the survivor clicks "Apply Now" and their data is submitted. For federal programs (FEMA, SBA), the platform can't submit on their behalf, so it provides a guided handoff with preparation checklist. This distinction must be crystal clear.

### Why "Recovery Roadmap" not "Eligibility Results"?
Framing matters. "Results" feels like pass/fail. "Roadmap" implies a path forward. The survivor has enough bad news — the UI should feel like the beginning of recovery, not another test.
