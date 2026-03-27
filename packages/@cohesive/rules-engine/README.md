# @cohesive/rules-engine

A configurable rules evaluation engine for eligibility determination, qualification checks, and business rule processing.

## Overview

This package provides a generic, reusable rules engine that can be customized for different domains:

- **Eligibility determination** (BRCA, NEMA survivor intake)
- **Loan underwriting** (credit/risk rules)
- **Access control** (permission rules)
- **Workflow routing** (business rules)
- **Compliance checking** (regulatory rules)

## Installation

```bash
npm install @cohesive/rules-engine
```

## Quick Start

```typescript
import {
  createRulesEngine,
  createStandardOutcomeResolver,
  getNestedValue,
} from '@cohesive/rules-engine';

// Define your context type
interface PersonContext {
  person: {
    age: number;
    income: number;
    county: string;
  };
  household: {
    size: number;
    receives_snap: boolean;
  };
}

// Create the engine
const eligibilityEngine = createRulesEngine<PersonContext, 'eligible' | 'ineligible' | 'conditional'>({
  name: 'my-eligibility-engine',

  // How to extract values from the context
  contextAccessor: (ctx, fieldPath) => {
    // Handle special cases
    if (fieldPath === 'age') return ctx.person.age;
    if (fieldPath === 'income') return ctx.person.income;
    // Fall back to nested path lookup
    return getNestedValue(ctx as Record<string, unknown>, fieldPath);
  },

  // Custom operators for your domain
  customOperators: {
    'fpl_percent_lte': (actual, expected, rule, ctx) => {
      const fplLimit = getFplForSize(ctx.household.size);
      const percent = (ctx.person.income / fplLimit) * 100;
      return percent <= Number(expected.value);
    },
  },

  // How to determine final outcome
  outcomeResolver: createStandardOutcomeResolver({
    eligible: 'eligible',
    ineligible: 'ineligible',
    conditional: 'conditional',
  }),
});

// Define rules (typically loaded from database)
const rules = [
  {
    id: '1',
    rule_code: 'AGE-MIN',
    name: 'Minimum Age',
    applies_to: 'person',
    field_path: 'age',
    operator: 'greater_than_or_equal',
    value: 18,
    rule_logic: 'must_pass',
    priority_order: 1,
    is_active: true,
    failure_message: 'Must be 18 or older',
    success_message: 'Age requirement met',
  },
  {
    id: '2',
    rule_code: 'INCOME-LIMIT',
    name: 'Income Limit',
    applies_to: 'household',
    field_path: 'income',
    operator: 'fpl_percent_lte',
    value: 200,
    rule_logic: 'must_pass',
    priority_order: 2,
    is_active: true,
    failure_message: 'Income exceeds 200% FPL',
    success_message: 'Income within limits',
  },
];

// Evaluate
const result = eligibilityEngine.evaluate(
  { person: { age: 25, income: 30000, county: 'Burke' }, household: { size: 3, receives_snap: false } },
  rules,
  'person-123',
  'person'
);

console.log(result.outcome); // 'eligible' | 'ineligible' | 'conditional'
console.log(result.rule_results); // Detailed results per rule
```

## Core Concepts

### Rules

A rule defines a single check to perform:

```typescript
interface Rule {
  id: string;
  rule_code: string;
  name: string;
  applies_to: string;        // 'person', 'household', 'survivor', etc.
  field_path: string;        // Dot notation: 'income.annual'
  operator: string;          // 'equals', 'greater_than', 'in', etc.
  value?: any;               // Single comparison value
  value_min?: any;           // For 'between' operator
  value_max?: any;           // For 'between' operator
  values?: any[];            // For 'in', 'not_in' operators
  rule_logic: RuleLogic;     // 'must_pass', 'should_pass', 'bonus', 'or_group_*'
  priority_order: number;
  is_active: boolean;
  failure_message: string;
  success_message: string;
}
```

### Rule Logic

- **`must_pass`**: Required. If any must_pass rule fails, the outcome is negative.
- **`should_pass`**: Warning. Failure is flagged but doesn't fail overall.
- **`bonus`**: Extra credit. Passing improves score/priority.
- **`or_group_*`**: OR group. At least one rule in the group must pass.

### Operators

Built-in operators:

| Category | Operators |
|----------|-----------|
| Comparison | `equals`, `not_equals`, `greater_than`, `greater_than_or_equal`, `less_than`, `less_than_or_equal`, `between` |
| Set | `in`, `not_in`, `contains`, `not_contains`, `intersects` |
| Boolean | `is_true`, `is_false`, `is_null`, `is_not_null` |
| String | `starts_with`, `ends_with`, `matches` (regex), `equals_ignore_case` |

Add custom operators:

```typescript
const engine = createRulesEngine({
  customOperators: {
    'fpl_percent_lte': (actual, expected, rule, ctx) => {
      // Custom FPL percentage check
      const fplLimit = getFplForHouseholdSize(ctx.householdSize);
      return (ctx.income / fplLimit) * 100 <= Number(expected.value);
    },
    'in_declared_counties': (actual, expected, rule, ctx) => {
      // NEMA: Check if county is in disaster declaration
      return ctx.disasterEvent.declaredCounties.includes(actual);
    },
  },
});
```

### OR Groups

Use OR groups when at least one of several conditions must be met:

```typescript
// Adult Day Center: 60+ OR 18+ with disability
const rules = [
  {
    rule_code: 'ADULT-DAY-AGE-MIN',
    rule_logic: 'must_pass',      // Always required
    field_path: 'age',
    operator: 'greater_than_or_equal',
    value: 18,
  },
  {
    rule_code: 'ADULT-DAY-SENIOR',
    rule_logic: 'or_group_adult_day',  // Part of OR group
    field_path: 'age',
    operator: 'greater_than_or_equal',
    value: 60,
  },
  {
    rule_code: 'ADULT-DAY-DISABILITY',
    rule_logic: 'or_group_adult_day',  // Part of same OR group
    field_path: 'disabled',
    operator: 'is_true',
  },
];
// Passes if: age >= 18 AND (age >= 60 OR disabled == true)
```

## Configuration

### Context Accessor

Defines how to extract values from your context object:

```typescript
contextAccessor: (context, fieldPath, rule) => {
  // Simple nested path
  if (fieldPath.includes('.')) {
    return getNestedValue(context, fieldPath);
  }

  // Special handling
  if (fieldPath === 'age' && context.person?.date_of_birth) {
    return calculateAge(context.person.date_of_birth);
  }

  // Rule-specific context
  if (rule.applies_to === 'person') {
    return context.person?.[fieldPath];
  }

  return context.household?.[fieldPath];
}
```

### Outcome Resolver

Determines the final outcome from rule results:

```typescript
outcomeResolver: (results, orGroups, context) => {
  // Check must_pass rules
  const mustPassFailed = results.filter(r => r.rule_logic === 'must_pass' && !r.passed);
  if (mustPassFailed.length > 0) return 'ineligible';

  // Check OR groups
  const failedOrGroups = orGroups.filter(g => !g.passed);
  if (failedOrGroups.length > 0) return 'ineligible';

  // Check for NEEDS_INFO (NEMA-specific)
  const needsInfo = results.filter(r => r.needs_info);
  if (needsInfo.length > 0) return 'needs_info';

  return 'eligible';
}
```

## Usage in Apps

### BRCA (Community Action Agency)

```typescript
// apps/brca/custom/services/EligibilityEngine.ts
import { createRulesEngine } from '@cohesive/rules-engine';

const engine = createRulesEngine<BrcaContext, BrcaOutcome>({
  name: 'brca-eligibility',
  contextAccessor: brcaContextAccessor,
  customOperators: { fpl_percent_lte: fplOperator },
  outcomeResolver: brcaOutcomeResolver,
});
```

### NEMA (Disaster Survivor Intake)

```typescript
// apps/nema/custom/services/EligibilityEngine.ts
import { createRulesEngine } from '@cohesive/rules-engine';

const engine = createRulesEngine<NemaContext, NemaOutcome>({
  name: 'nema-survivor-eligibility',
  contextAccessor: nemaContextAccessor,
  customOperators: { in_declared_counties: declaredCountiesOperator },
  outcomeResolver: nemaOutcomeResolver,
});
```

## Pattern Registration

This package implements the **Rules Engine** pattern for the Cohesive platform.

**Triggers**: "eligibility", "qualification", "rules", "criteria", "determine if qualifies"

**Provides**:
- Configurable rule evaluation
- Standard operators + custom extension
- Rule grouping (must_pass, or_group, etc.)
- Outcome resolution

See `src/core/patterns/rules-engine.ts` for pattern registration.
