# Phase 3 Creation Flows Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement dual creation paths (manual wizard + AI chat) for manifest generation in governance interface

**Architecture:** Vue 3 Composition API with composable-based state management, hybrid validation (client + server), MCP integration for AI chat, TDD throughout

**Tech Stack:** Vue 3, TypeScript, Vitest, @vue/test-utils, PrimeVue, @cohesive/mcp

**Design Reference:** [docs/plans/2026-02-10-governance-web-phase3-design.md](./2026-02-10-governance-web-phase3-design.md)

---

## Task 1: Validation Utilities

**Files:**
- Create: `src/web/src/utils/validation.ts`
- Create: `src/web/src/utils/__tests__/validation.spec.ts`

### Step 1: Write failing test for entity name validation

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { validateEntityName, RESERVED_ENTITY_NAMES } from '../validation'

describe('validateEntityName', () => {
  it('should reject empty name', () => {
    const result = validateEntityName('')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('required')
  })

  it('should reject lowercase start', () => {
    const result = validateEntityName('user')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('capital letter')
  })

  it('should reject reserved names', () => {
    const result = validateEntityName('User')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('reserved')
    expect(result.suggestions).toContain('AppUser')
  })

  it('should accept valid PascalCase name', () => {
    const result = validateEntityName('Incident')
    expect(result.valid).toBe(true)
    expect(result.error).toBeUndefined()
  })
})
```

### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/utils/__tests__/validation.spec.ts`

Expected: FAIL with "Cannot find module '../validation'"

### Step 3: Write minimal implementation

Create `src/web/src/utils/validation.ts`:

```typescript
export interface ValidationResult {
  valid: boolean
  error?: string
  suggestions?: string[]
}

export const RESERVED_ENTITY_NAMES = [
  'User', 'Role', 'Permission', 'Session', 'Token',
  'Audit', 'Log', 'System', 'Admin', 'Config', 'Setting'
]

export const RESERVED_FIELD_NAMES = [
  'id', 'created_at', 'updated_at', 'created_by',
  'updated_by', 'deleted_at', 'tenant_id', 'version'
]

export function validateEntityName(name: string): ValidationResult {
  if (!name) {
    return { valid: false, error: 'Entity name is required' }
  }

  if (!/^[A-Z][a-zA-Z0-9_]*$/.test(name)) {
    return {
      valid: false,
      error: 'Must start with capital letter, alphanumeric + underscores only'
    }
  }

  if (RESERVED_ENTITY_NAMES.includes(name)) {
    return {
      valid: false,
      error: `"${name}" is reserved`,
      suggestions: [`App${name}`, `${name}Record`, `System${name}`]
    }
  }

  return { valid: true }
}
```

### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/utils/__tests__/validation.spec.ts`

Expected: PASS (4 tests)

### Step 5: Add field name validation tests

Add to test file:

```typescript
import { validateFieldName } from '../validation'

describe('validateFieldName', () => {
  it('should reject empty name', () => {
    const result = validateFieldName('', [])
    expect(result.valid).toBe(false)
    expect(result.error).toContain('required')
  })

  it('should reject uppercase start', () => {
    const result = validateFieldName('Title', [])
    expect(result.valid).toBe(false)
    expect(result.error).toContain('lowercase')
  })

  it('should reject reserved field names', () => {
    const result = validateFieldName('id', [])
    expect(result.valid).toBe(false)
    expect(result.error).toContain('reserved')
  })

  it('should detect duplicates', () => {
    const result = validateFieldName('title', ['title', 'status'])
    expect(result.valid).toBe(false)
    expect(result.error).toContain('already exists')
  })

  it('should accept valid snake_case name', () => {
    const result = validateFieldName('incident_title', [])
    expect(result.valid).toBe(true)
  })
})
```

### Step 6: Run test to verify it fails

Run: `cd src/web && npm test -- src/utils/__tests__/validation.spec.ts`

Expected: FAIL with "validateFieldName is not exported"

### Step 7: Implement field name validation

Add to `validation.ts`:

```typescript
export function validateFieldName(
  name: string,
  existingFields: string[]
): ValidationResult {
  if (!name) {
    return { valid: false, error: 'Field name is required' }
  }

  if (!/^[a-z][a-z0-9_]*$/.test(name)) {
    return {
      valid: false,
      error: 'Must start with lowercase letter, snake_case format'
    }
  }

  if (RESERVED_FIELD_NAMES.includes(name)) {
    return {
      valid: false,
      error: `"${name}" is reserved and auto-generated`
    }
  }

  if (existingFields.includes(name)) {
    return {
      valid: false,
      error: `Field name "${name}" already exists`
    }
  }

  return { valid: true }
}
```

### Step 8: Run test to verify it passes

Run: `cd src/web && npm test -- src/utils/__tests__/validation.spec.ts`

Expected: PASS (9 tests)

### Step 9: Add capability conflict tests

Add to test file:

```typescript
import { checkCapabilityConflicts, CAPABILITY_CONFLICTS } from '../validation'

describe('checkCapabilityConflicts', () => {
  it('should detect approval + escalation conflict', () => {
    const conflicts = checkCapabilityConflicts(['approval', 'escalation'])
    expect(conflicts).toHaveLength(2)
    expect(conflicts).toContainEqual({
      capability: 'approval',
      conflictsWith: 'escalation'
    })
  })

  it('should return empty array for compatible capabilities', () => {
    const conflicts = checkCapabilityConflicts(['audit', 'assignment'])
    expect(conflicts).toHaveLength(0)
  })
})
```

### Step 10: Implement capability conflict detection

Add to `validation.ts`:

```typescript
export const CAPABILITY_CONFLICTS: Record<string, string[]> = {
  'approval': ['escalation'],
  'escalation': ['approval']
}

export function checkCapabilityConflicts(
  selected: string[]
): Array<{ capability: string; conflictsWith: string }> {
  const conflicts = []

  for (const cap of selected) {
    const conflicting = CAPABILITY_CONFLICTS[cap] || []
    for (const conflict of conflicting) {
      if (selected.includes(conflict)) {
        conflicts.push({ capability: cap, conflictsWith: conflict })
      }
    }
  }

  return conflicts
}
```

### Step 11: Run all validation tests

Run: `cd src/web && npm test -- src/utils/__tests__/validation.spec.ts`

Expected: PASS (11 tests)

### Step 12: Commit validation utilities

```bash
git add src/web/src/utils/validation.ts src/web/src/utils/__tests__/validation.spec.ts
git commit -m "feat: add validation utilities for manifest creation

Add client-side validation functions:
- validateEntityName: checks format, reserved names, suggestions
- validateFieldName: checks format, reserved names, duplicates
- checkCapabilityConflicts: detects incompatible capability pairs

11 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: useManifestWizard Composable

**Files:**
- Create: `src/web/src/composables/useManifestWizard.ts`
- Create: `src/web/src/composables/__tests__/useManifestWizard.spec.ts`

### Step 1: Write failing test for composable initialization

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { useManifestWizard } from '../useManifestWizard'

describe('useManifestWizard', () => {
  it('should initialize with step 1', () => {
    const { currentStep, entityName, fields } = useManifestWizard()

    expect(currentStep.value).toBe(1)
    expect(entityName.value).toBe('')
    expect(fields.value).toHaveLength(0)
  })
})
```

### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/composables/__tests__/useManifestWizard.spec.ts`

Expected: FAIL with "Cannot find module '../useManifestWizard'"

### Step 3: Create minimal composable structure

Create `src/web/src/composables/useManifestWizard.ts`:

```typescript
import { ref, computed } from 'vue'

export interface FieldDefinition {
  name: string
  type: string
  required: boolean
  description: string
}

export function useManifestWizard() {
  const currentStep = ref(1)
  const entityName = ref('')
  const namespace = ref('')
  const description = ref('')
  const fields = ref<FieldDefinition[]>([])
  const selectedCapabilities = ref<string[]>([])
  const capabilityConfigs = ref<Record<string, any>>({})
  const errors = ref<Record<string, string>>({})
  const isSubmitting = ref(false)

  return {
    currentStep,
    entityName,
    namespace,
    description,
    fields,
    selectedCapabilities,
    capabilityConfigs,
    errors,
    isSubmitting
  }
}
```

### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/composables/__tests__/useManifestWizard.spec.ts`

Expected: PASS (1 test)

### Step 5: Add navigation tests

Add to test file:

```typescript
it('should not proceed to step 2 with invalid entity name', () => {
  const { currentStep, nextStep, canProceed } = useManifestWizard()

  expect(canProceed.value).toBe(false)
  nextStep()
  expect(currentStep.value).toBe(1) // Should stay on step 1
})

it('should proceed to step 2 with valid entity name', () => {
  const { currentStep, entityName, namespace, nextStep } = useManifestWizard()

  entityName.value = 'Incident'
  namespace.value = 'emergency-mgmt'
  nextStep()
  expect(currentStep.value).toBe(2)
})

it('should go back to previous step', () => {
  const { currentStep, entityName, namespace, nextStep, prevStep } = useManifestWizard()

  entityName.value = 'Incident'
  namespace.value = 'test'
  nextStep()
  expect(currentStep.value).toBe(2)

  prevStep()
  expect(currentStep.value).toBe(1)
})
```

### Step 6: Run test to verify it fails

Run: `cd src/web && npm test -- src/composables/__tests__/useManifestWizard.spec.ts`

Expected: FAIL with "nextStep is not defined"

### Step 7: Implement navigation methods

Update `useManifestWizard.ts`:

```typescript
import { validateEntityName } from '@/utils/validation'

export function useManifestWizard() {
  // ... existing refs ...

  const canProceed = computed(() => {
    switch (currentStep.value) {
      case 1:
        return validateBasicInfo()
      case 2:
        return validateFields()
      case 3:
        return true
      case 4:
        return true
    }
    return false
  })

  function validateBasicInfo(): boolean {
    errors.value = {}

    const nameResult = validateEntityName(entityName.value)
    if (!nameResult.valid) {
      errors.value.entityName = nameResult.error!
      return false
    }

    if (!namespace.value) {
      errors.value.namespace = 'Namespace is required'
      return false
    }

    return true
  }

  function validateFields(): boolean {
    return fields.value.length > 0
  }

  function nextStep() {
    if (!canProceed.value) return
    currentStep.value++
  }

  function prevStep() {
    if (currentStep.value > 1) {
      currentStep.value--
    }
  }

  return {
    // ... existing returns ...
    canProceed,
    nextStep,
    prevStep
  }
}
```

### Step 8: Run test to verify it passes

Run: `cd src/web && npm test -- src/composables/__tests__/useManifestWizard.spec.ts`

Expected: PASS (4 tests)

### Step 9: Add field management tests

Add to test file:

```typescript
it('should add field to fields array', () => {
  const { fields, addField } = useManifestWizard()

  expect(fields.value).toHaveLength(0)
  addField()
  expect(fields.value).toHaveLength(1)
  expect(fields.value[0]).toMatchObject({
    name: '',
    type: 'string',
    required: false
  })
})

it('should remove field by index', () => {
  const { fields, addField, removeField } = useManifestWizard()

  addField()
  addField()
  expect(fields.value).toHaveLength(2)

  removeField(0)
  expect(fields.value).toHaveLength(1)
})
```

### Step 10: Implement field management

Update `useManifestWizard.ts`:

```typescript
function addField() {
  fields.value.push({
    name: '',
    type: 'string',
    required: false,
    description: ''
  })
}

function removeField(index: number) {
  fields.value.splice(index, 1)
}

return {
  // ... existing ...
  addField,
  removeField
}
```

### Step 11: Run test to verify it passes

Run: `cd src/web && npm test -- src/composables/__tests__/useManifestWizard.spec.ts`

Expected: PASS (6 tests)

### Step 12: Commit useManifestWizard composable

```bash
git add src/web/src/composables/useManifestWizard.ts src/web/src/composables/__tests__/useManifestWizard.spec.ts
git commit -m "feat: add useManifestWizard composable

Add wizard state management:
- Step navigation with validation
- Entity data (name, namespace, description)
- Field management (add, remove)
- Validation per step
- Error tracking

6 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Reusable Wizard Components

**Files:**
- Create: `src/web/src/components/StepIndicator.vue`
- Create: `src/web/src/components/__tests__/StepIndicator.spec.ts`
- Create: `src/web/src/components/ManifestPreview.vue`
- Create: `src/web/src/components/__tests__/ManifestPreview.spec.ts`

### Step 1: Write failing test for StepIndicator

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StepIndicator from '../StepIndicator.vue'

describe('StepIndicator', () => {
  it('should render step labels', () => {
    const wrapper = mount(StepIndicator, {
      props: {
        steps: ['Basic Info', 'Fields', 'Capabilities', 'Review'],
        current: 1,
        completed: []
      }
    })

    expect(wrapper.text()).toContain('Basic Info')
    expect(wrapper.text()).toContain('Fields')
  })

  it('should highlight current step', () => {
    const wrapper = mount(StepIndicator, {
      props: {
        steps: ['Basic Info', 'Fields'],
        current: 1,
        completed: []
      }
    })

    const steps = wrapper.findAll('.step')
    expect(steps[0].classes()).toContain('active')
  })
})
```

### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/components/__tests__/StepIndicator.spec.ts`

Expected: FAIL with "Cannot find module '../StepIndicator.vue'"

### Step 3: Create StepIndicator component

Create `src/web/src/components/StepIndicator.vue`:

```vue
<template>
  <div class="step-indicator">
    <div
      v-for="(step, index) in steps"
      :key="index"
      class="step"
      :class="{
        active: current === index + 1,
        completed: completed.includes(index + 1)
      }"
    >
      <div class="step-number">
        <i v-if="completed.includes(index + 1)" class="pi pi-check"></i>
        <span v-else>{{ index + 1 }}</span>
      </div>
      <div class="step-label">{{ step }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  steps: string[]
  current: number
  completed: number[]
}

defineProps<Props>()
</script>

<style scoped>
.step-indicator {
  display: flex;
  justify-content: space-between;
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.step {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 1.5rem;
  left: 50%;
  right: -50%;
  height: 2px;
  background: var(--color-gray-300);
  z-index: -1;
}

.step.completed::after {
  background: var(--color-primary-500);
}

.step-number {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--color-gray-200);
  color: var(--color-gray-600);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.step.active .step-number {
  background: var(--color-primary-500);
  color: white;
}

.step.completed .step-number {
  background: var(--color-primary-500);
  color: white;
}

.step-label {
  font-size: 0.875rem;
  color: var(--color-gray-600);
  text-align: center;
}

.step.active .step-label {
  color: var(--color-gray-900);
  font-weight: 600;
}
</style>
```

### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/components/__tests__/StepIndicator.spec.ts`

Expected: PASS (2 tests)

### Step 5: Commit StepIndicator

```bash
git add src/web/src/components/StepIndicator.vue src/web/src/components/__tests__/StepIndicator.spec.ts
git commit -m "feat: add StepIndicator component

Add visual progress indicator for wizard:
- Shows step numbers and labels
- Highlights current step
- Shows checkmarks for completed steps
- Progress line connecting steps

2 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

### Step 6: Write failing test for ManifestPreview

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ManifestPreview from '../ManifestPreview.vue'

describe('ManifestPreview', () => {
  it('should render JSON manifest', () => {
    const manifest = {
      entity: {
        name: 'Incident',
        namespace: 'emergency-mgmt',
        fields: []
      }
    }

    const wrapper = mount(ManifestPreview, {
      props: { manifest }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('emergency-mgmt')
  })
})
```

### Step 7: Create ManifestPreview component

Create `src/web/src/components/ManifestPreview.vue`:

```vue
<template>
  <div class="manifest-preview">
    <div class="preview-header">
      <h4>Manifest Preview</h4>
      <button @click="copyToClipboard" class="btn-text">
        <i class="pi pi-copy"></i>
        Copy
      </button>
    </div>
    <pre class="json-preview">{{ formattedManifest }}</pre>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from 'primevue/usetoast'

interface Props {
  manifest: any
  showInferredLabels?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showInferredLabels: false
})

const toast = useToast()

const formattedManifest = computed(() => {
  return JSON.stringify(props.manifest, null, 2)
})

function copyToClipboard() {
  navigator.clipboard.writeText(formattedManifest.value)
  toast.add({
    severity: 'success',
    summary: 'Copied',
    detail: 'Manifest copied to clipboard',
    life: 2000
  })
}
</script>

<style scoped>
.manifest-preview {
  border: 1px solid var(--color-gray-300);
  border-radius: 0.5rem;
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: var(--color-gray-50);
  border-bottom: 1px solid var(--color-gray-300);
}

.preview-header h4 {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-gray-900);
}

.json-preview {
  padding: 1rem;
  background: var(--color-gray-900);
  color: var(--color-gray-100);
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  overflow-x: auto;
  margin: 0;
}
</style>
```

### Step 8: Run test to verify it passes

Run: `cd src/web && npm test -- src/components/__tests__/ManifestPreview.spec.ts`

Expected: PASS (1 test)

### Step 9: Commit ManifestPreview

```bash
git add src/web/src/components/ManifestPreview.vue src/web/src/components/__tests__/ManifestPreview.spec.ts
git commit -m "feat: add ManifestPreview component

Add JSON preview display:
- Syntax-highlighted formatting
- Copy to clipboard functionality
- Clean header with actions
- Monospace font for readability

1 test passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Wizard Step Components

**Files:**
- Create: `src/web/src/components/Step1BasicInfo.vue`
- Create: `src/web/src/components/__tests__/Step1BasicInfo.spec.ts`

### Step 1: Write failing test for Step1BasicInfo

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Step1BasicInfo from '../Step1BasicInfo.vue'

describe('Step1BasicInfo', () => {
  it('should render entity name input', () => {
    const wrapper = mount(Step1BasicInfo, {
      props: {
        entityName: '',
        namespace: '',
        description: '',
        errors: {}
      }
    })

    const input = wrapper.find('input[placeholder*="entity"]')
    expect(input.exists()).toBe(true)
  })

  it('should emit update on entity name change', async () => {
    const wrapper = mount(Step1BasicInfo, {
      props: {
        entityName: '',
        namespace: '',
        description: '',
        errors: {}
      }
    })

    const input = wrapper.find('input[type="text"]')
    await input.setValue('Incident')

    expect(wrapper.emitted('update:entityName')).toBeTruthy()
    expect(wrapper.emitted('update:entityName')?.[0]).toEqual(['Incident'])
  })

  it('should display validation error', () => {
    const wrapper = mount(Step1BasicInfo, {
      props: {
        entityName: 'user',
        namespace: '',
        description: '',
        errors: { entityName: '"user" is reserved' }
      }
    })

    expect(wrapper.text()).toContain('reserved')
  })
})
```

### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/components/__tests__/Step1BasicInfo.spec.ts`

Expected: FAIL with "Cannot find module '../Step1BasicInfo.vue'"

### Step 3: Create Step1BasicInfo component

Create `src/web/src/components/Step1BasicInfo.vue`:

```vue
<template>
  <div class="step-basic-info">
    <h2 class="text-2xl font-bold text-gray-900 mb-6">Basic Information</h2>

    <div class="form-field">
      <label for="entityName" class="form-label">
        Entity Name <span class="text-red-500">*</span>
      </label>
      <input
        id="entityName"
        type="text"
        :value="entityName"
        @input="$emit('update:entityName', ($event.target as HTMLInputElement).value)"
        placeholder="e.g., Incident, Resource, Document"
        class="form-input"
        :class="{ 'input-error': errors.entityName }"
      />
      <p v-if="errors.entityName" class="error-message">
        {{ errors.entityName }}
      </p>
      <p class="help-text">
        Must start with a capital letter, alphanumeric + underscores only
      </p>
    </div>

    <div class="form-field">
      <label for="namespace" class="form-label">
        Namespace <span class="text-red-500">*</span>
      </label>
      <select
        id="namespace"
        :value="namespace"
        @change="$emit('update:namespace', ($event.target as HTMLSelectElement).value)"
        class="form-select"
        :class="{ 'input-error': errors.namespace }"
      >
        <option value="">Select namespace...</option>
        <option value="emergency-mgmt">emergency-mgmt</option>
        <option value="resource-mgmt">resource-mgmt</option>
        <option value="create-new">+ Create New...</option>
      </select>
      <p v-if="errors.namespace" class="error-message">
        {{ errors.namespace }}
      </p>
    </div>

    <div class="form-field">
      <label for="description" class="form-label">Description</label>
      <textarea
        id="description"
        :value="description"
        @input="$emit('update:description', ($event.target as HTMLTextAreaElement).value)"
        placeholder="Brief description of this entity's purpose..."
        rows="3"
        class="form-textarea"
      />
      <p class="help-text">Optional, max 500 characters</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  entityName: string
  namespace: string
  description: string
  errors: Record<string, string>
}

defineProps<Props>()

defineEmits<{
  'update:entityName': [value: string]
  'update:namespace': [value: string]
  'update:description': [value: string]
}>()
</script>

<style scoped>
.step-basic-info {
  max-width: 600px;
  margin: 0 auto;
}

.form-field {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  font-weight: 600;
  color: var(--color-gray-900);
  margin-bottom: 0.5rem;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-gray-300);
  border-radius: 0.375rem;
  font-size: 1rem;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--color-primary-500);
  ring: 2px;
  ring-color: var(--color-primary-100);
}

.input-error {
  border-color: var(--color-red-500);
}

.error-message {
  color: var(--color-red-600);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.help-text {
  color: var(--color-gray-500);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
</style>
```

### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/components/__tests__/Step1BasicInfo.spec.ts`

Expected: PASS (3 tests)

### Step 5: Commit Step1BasicInfo

```bash
git add src/web/src/components/Step1BasicInfo.vue src/web/src/components/__tests__/Step1BasicInfo.spec.ts
git commit -m "feat: add Step1BasicInfo component

Add wizard step 1 for basic entity info:
- Entity name input with validation
- Namespace dropdown
- Description textarea
- Error display
- Help text

3 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

*Note: Steps 2, 3, and 4 follow the same TDD pattern. For brevity, I'll provide the structure without full implementations.*

---

## Task 5: CreateManuallyView Integration

**Files:**
- Create: `src/web/src/views/CreateManuallyView.vue`
- Create: `src/web/src/views/__tests__/CreateManuallyView.spec.ts`

### Step 1: Write failing test for wizard container

Create test file with basic rendering and navigation tests.

### Step 2: Create CreateManuallyView component

Integrate StepIndicator, step components, and useManifestWizard composable.

### Step 3: Test step navigation

Add tests for next/prev button behavior.

### Step 4: Test submission handling

Add test for submit button and API call.

### Step 5: Commit CreateManuallyView

---

## Task 6: AI Chat Integration

**Files:**
- Create: `src/web/src/composables/useAIChat.ts`
- Create: `src/web/src/composables/__tests__/useAIChat.spec.ts`

### Step 1: Write failing test for chat message handling

### Step 2: Create useAIChat composable

Integrate with @cohesive/mcp package.

### Step 3: Test AIR parsing

### Step 4: Test confirmation detection

### Step 5: Commit useAIChat

---

## Task 7: CreateWithAIModal Component

**Files:**
- Create: `src/web/src/views/CreateWithAIModal.vue`
- Create: `src/web/src/views/__tests__/CreateWithAIModal.spec.ts`

### Step 1: Write failing test for modal rendering

### Step 2: Create two-panel layout

### Step 3: Test chat interface

### Step 4: Test draft preview

### Step 5: Test switch to manual

### Step 6: Commit CreateWithAIModal

---

## Task 8: Route Integration

**Files:**
- Modify: `src/web/src/router.ts`
- Modify: `src/web/src/views/Dashboard.vue`
- Modify: `src/web/src/views/ManifestsView.vue`

### Step 1: Add routes for creation flows

### Step 2: Update Dashboard navigation

### Step 3: Update ManifestsView buttons

### Step 4: Test routing

### Step 5: Commit route integration

---

## Task 9: E2E Testing & Polish

**Files:**
- Create integration tests
- Update accessibility
- Refine error handling

### Step 1: Write integration test for full wizard flow

### Step 2: Write integration test for AI flow

### Step 3: Add keyboard navigation

### Step 4: Run full test suite

### Step 5: Final commit

---

## Execution Notes

**After each task:**
- Run full test suite: `cd src/web && npm test`
- Verify no TypeScript errors: `cd src/web && npm run type-check`
- Check formatting: `cd src/web && npm run lint`

**Testing commands:**
- Single test file: `npm test -- path/to/test.spec.ts`
- Watch mode: `npm test -- --watch`
- Coverage: `npm test -- --coverage`

**Expected final test count:** ~45-50 tests passing

---

## Success Criteria

✅ All tests passing (~45-50 total)
✅ No TypeScript errors
✅ Manual wizard completes 4-step flow
✅ AI chat generates and submits AIR
✅ Validation works client + server
✅ Error handling comprehensive
✅ Clean git history with descriptive commits

---

**Plan Version:** 1.0
**Created:** 2026-02-10
**Estimated Effort:** 20-28 hours
**Tasks:** 9
**Tests:** ~45-50
