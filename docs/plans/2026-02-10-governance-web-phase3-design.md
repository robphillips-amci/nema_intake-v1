# Phase 3 Design: Creation Flows - Governance Web Interface

> **Date:** 2026-02-10
> **Status:** Approved Design
> **Purpose:** Implement dual creation paths for manifest generation
> **Phase:** Phase 3 - Creation Flows (Manual + AI-Assisted)
> **Dependencies:** Phase 1 (foundation), Phase 2 (data layer)

---

## Executive Summary

Phase 3 implements two complementary workflows for creating entity manifests in the Cohesive governance interface. Users can choose between a structured 4-step wizard or an AI-assisted conversational interface, both leading to the same pipeline submission endpoint.

**Key Design Decisions:**
- **Two Creation Paths**: Manual wizard for structured input, AI chat for conversational creation
- **Hybrid Validation**: Client-side checks for instant feedback, server-side authority for final validation
- **Composable Architecture**: Vue 3 Composition API following Phase 2 patterns
- **MCP Integration**: Leverage existing @cohesive/mcp package for AI chat
- **In-Memory Drafts**: No persistence (simplifies MVP, forces completion in one session)
- **Comprehensive TDD**: ~40-50 tests covering all components and flows

---

## Architecture Overview

### Two Creation Paths

**1. Manual Creation (CreateManuallyView.vue)**

A 4-step wizard with progressive validation:
- **Step 1**: Basic Info (entity name, namespace, description)
- **Step 2**: Fields (dynamic field builder with type-specific options)
- **Step 3**: Capabilities (selection + configuration with conflict detection)
- **Step 4**: Review & Submit (validation display + manifest preview)

Progressive validation provides instant feedback at each step, catching obvious errors before submission.

**2. AI-Assisted Creation (CreateWithAIModal.vue)**

A conversational interface using @cohesive/mcp:
- **Left Panel (40%)**: Chat interface with conversation history
- **Right Panel (60%)**: Live draft preview showing AIR structure
  - "What I Heard" section (explicit specifications only)
  - "What I Plan" section (complete proposal with inferred values)
- **Bottom Actions**: Refine conversation, switch to manual, or submit to pipeline

Implements draft mode and intent fidelity principles from ARCHITECTURE.md.

### Shared Infrastructure

**Core Composables:**
- `useManifestWizard()` - State management for wizard flow
- `useManifestValidation()` - Client-side validation rules
- `useAIChat()` - MCP integration and AIR parsing

**Validation Utilities:**
- Reserved name lists (entities and fields)
- Validation functions (entity names, field names, namespaces)
- Capability conflict matrix

**Submission Flow:**
Both paths submit to: `POST /api/pipeline`
- Manual path sends complete manifest payload
- AI path sends AIR structure
- Server runs all 18 validators (defense in depth)
- Results displayed in UI with actionable feedback

---

## Core Composables

### useManifestWizard.ts

Manages the entire manual wizard flow with reactive state:

```typescript
export function useManifestWizard() {
  // Step navigation
  const currentStep = ref(1)
  const canProceed = computed(() => validateCurrentStep())

  // Entity data (Step 1)
  const entityName = ref('')
  const namespace = ref('')
  const description = ref('')

  // Fields data (Step 2)
  const fields = ref<FieldDefinition[]>([])

  // Capabilities data (Step 3)
  const selectedCapabilities = ref<string[]>([])
  const capabilityConfigs = ref<Record<string, any>>({})

  // Validation state
  const errors = ref<Record<string, string>>({})
  const isSubmitting = ref(false)

  // Methods
  function nextStep() {
    if (!validateCurrentStep()) return
    currentStep.value++
  }

  function prevStep() {
    if (currentStep.value > 1) {
      currentStep.value--
    }
  }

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

  function validateCurrentStep(): boolean {
    errors.value = {}

    switch (currentStep.value) {
      case 1:
        return validateBasicInfo()
      case 2:
        return validateFields()
      case 3:
        return validateCapabilities()
      case 4:
        return true // Server validation in this step
    }

    return false
  }

  async function submitManifest() {
    isSubmitting.value = true
    try {
      const payload = buildManifestPayload()
      const response = await fetch('/api/pipeline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || 'Submission failed')
      }

      const data = await response.json()
      return data
    } catch (e) {
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    // State
    currentStep,
    canProceed,
    entityName,
    namespace,
    description,
    fields,
    selectedCapabilities,
    capabilityConfigs,
    errors,
    isSubmitting,

    // Methods
    nextStep,
    prevStep,
    addField,
    removeField,
    validateCurrentStep,
    submitManifest
  }
}
```

### useManifestValidation.ts

Extracts validation logic for reusability and testing:

```typescript
export function useManifestValidation() {
  const { patterns } = usePatternLibrary() // from Phase 2

  function validateEntityName(name: string): ValidationResult {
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

  function validateFieldName(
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

  function validateNamespace(namespace: string): ValidationResult {
    if (!namespace) {
      return { valid: false, error: 'Namespace is required' }
    }

    if (!/^[a-z][a-z0-9-]*$/.test(namespace)) {
      return {
        valid: false,
        error: 'Must be lowercase with hyphens only'
      }
    }

    return { valid: true }
  }

  function checkCapabilityConflicts(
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

  return {
    validateEntityName,
    validateFieldName,
    validateNamespace,
    checkCapabilityConflicts,
    validateFieldType
  }
}

// Reserved names
export const RESERVED_ENTITY_NAMES = [
  'User', 'Role', 'Permission', 'Session', 'Token',
  'Audit', 'Log', 'System', 'Admin', 'Config', 'Setting'
]

export const RESERVED_FIELD_NAMES = [
  'id', 'created_at', 'updated_at', 'created_by',
  'updated_by', 'deleted_at', 'tenant_id', 'version'
]

// Capability conflict matrix
export const CAPABILITY_CONFLICTS: Record<string, string[]> = {
  'approval': ['escalation'],
  'escalation': ['approval']
}
```

### useAIChat.ts

Handles MCP integration for AI-assisted creation:

```typescript
export function useAIChat() {
  const messages = ref<Message[]>([])
  const currentDraft = ref<AIR | null>(null)
  const isProcessing = ref(false)
  const error = ref<string | null>(null)

  async function sendMessage(userMessage: string) {
    isProcessing.value = true
    error.value = null

    // Add user message to history
    messages.value.push({
      id: crypto.randomUUID(),
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    })

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          message: userMessage,
          conversationId: getConversationId()
        })
      })

      if (!response.ok) {
        throw new Error('Failed to get AI response')
      }

      const data = await response.json()

      // Add assistant message
      messages.value.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      })

      // Update draft if AIR provided
      if (data.air) {
        currentDraft.value = data.air
      }

    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Chat error'
      console.error('Chat error:', e)
    } finally {
      isProcessing.value = false
    }
  }

  function clearConversation() {
    messages.value = []
    currentDraft.value = null
    error.value = null
  }

  function detectConfirmation(message: string): boolean {
    const confirmKeywords = [
      'confirm', 'looks good', 'yes', 'submit',
      'go ahead', 'proceed', 'correct', 'perfect'
    ]

    const lowerMessage = message.toLowerCase().trim()
    return confirmKeywords.some(keyword => lowerMessage.includes(keyword))
  }

  return {
    messages,
    currentDraft,
    isProcessing,
    error,
    sendMessage,
    clearConversation,
    detectConfirmation
  }
}
```

---

## Manual Wizard UI Components

### CreateManuallyView.vue

Main wizard container with step management:

```vue
<template>
  <div class="wizard-container">
    <!-- Progress Stepper -->
    <div class="stepper-header">
      <StepIndicator
        :steps="STEP_LABELS"
        :current="currentStep"
        :completed="completedSteps"
      />
    </div>

    <!-- Step Content -->
    <div class="step-content">
      <Step1BasicInfo
        v-if="currentStep === 1"
        v-model:entityName="entityName"
        v-model:namespace="namespace"
        v-model:description="description"
        :errors="errors"
        @validate="validateStep1"
      />

      <Step2Fields
        v-if="currentStep === 2"
        v-model:fields="fields"
        :errors="errors"
        @add-field="addField"
        @remove-field="removeField"
        @validate="validateStep2"
      />

      <Step3Capabilities
        v-if="currentStep === 3"
        v-model:selected="selectedCapabilities"
        v-model:configs="capabilityConfigs"
        :conflicts="capabilityConflicts"
        @validate="validateStep3"
      />

      <Step4Review
        v-if="currentStep === 4"
        :manifest="previewManifest"
        :validation-results="validationResults"
        :is-validating="isValidating"
      />
    </div>

    <!-- Navigation Footer -->
    <div class="wizard-footer">
      <button
        v-if="currentStep > 1"
        @click="prevStep"
        class="btn-secondary"
      >
        <i class="pi pi-chevron-left"></i>
        Back
      </button>

      <div class="flex-spacer"></div>

      <button
        v-if="currentStep < 4"
        @click="nextStep"
        :disabled="!canProceed"
        class="btn-primary"
      >
        Next
        <i class="pi pi-chevron-right"></i>
      </button>

      <button
        v-if="currentStep === 4"
        @click="handleSubmit"
        :disabled="!allValidationsPassed || isSubmitting"
        class="btn-success"
      >
        <i class="pi pi-check"></i>
        Submit to Pipeline
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useManifestWizard } from '@/composables/useManifestWizard'

const router = useRouter()
const toast = useToast()

const {
  currentStep,
  canProceed,
  entityName,
  namespace,
  description,
  fields,
  selectedCapabilities,
  capabilityConfigs,
  errors,
  isSubmitting,
  nextStep,
  prevStep,
  addField,
  removeField,
  submitManifest
} = useManifestWizard()

const STEP_LABELS = ['Basic Info', 'Fields', 'Capabilities', 'Review']

const completedSteps = computed(() => {
  return Array.from({ length: currentStep.value - 1 }, (_, i) => i + 1)
})

const previewManifest = computed(() => {
  return {
    entity: {
      name: entityName.value,
      namespace: namespace.value,
      description: description.value,
      fields: fields.value,
      capabilities: selectedCapabilities.value
    }
  }
})

async function handleSubmit() {
  try {
    const result = await submitManifest()
    toast.add({
      severity: 'success',
      summary: 'Manifest Submitted',
      detail: 'Your manifest has been submitted to the pipeline',
      life: 3000
    })
    router.push('/reviews')
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: 'Submission Failed',
      detail: e instanceof Error ? e.message : 'Failed to submit manifest',
      life: 5000
    })
  }
}
</script>
```

### Reusable Components

**StepIndicator.vue** - Visual progress bar:
- Shows step numbers with labels
- Highlights current step
- Shows checkmarks for completed steps
- Connects steps with progress line

**FieldBuilder.vue** - Single field row:
- Field name input with validation
- Type dropdown (string, number, choice, reference, etc.)
- Required checkbox
- Type-specific options (conditional rendering)
- Delete button

**CapabilityCard.vue** - Capability selection:
- Checkbox with capability name
- Description text
- Info icon with tooltip (full details)
- Badge showing "Adds X fields"
- Expandable configuration panel (for lifecycle, SLA, etc.)
- Conflict warning display

**ManifestPreview.vue** - JSON display:
- Syntax-highlighted JSON (use Prism.js or highlight.js)
- Collapsible sections
- Copy button
- Shows inferred values with labels (for AI flow)
- Line numbers
- Read-only display

**ValidationCheckList.vue** - Validation results:
- List of all 18 validator checks
- Icon per check: ✅ (pass), ❌ (fail), ⚠️ (warning)
- Check name in bold
- Status badge (Pass/Fail/Warning)
- Expandable details section
- Click failed check to jump to relevant step
- Summary count: "17 of 18 checks passed"

---

## AI-Assisted Creation UI

### CreateWithAIModal.vue

Full-screen modal with two-panel layout:

```vue
<template>
  <Dialog
    :visible="true"
    modal
    :closable="true"
    :dismissableMask="false"
    :style="{ width: '95vw', height: '90vh' }"
    @hide="$emit('close')"
  >
    <template #header>
      <h2>Create Manifest with AI</h2>
    </template>

    <div class="ai-creation-layout">
      <!-- Left Panel: Chat (40%) -->
      <div class="chat-panel">
        <div class="chat-header">
          <h3>Describe Your Entity</h3>
          <button @click="clearConversation" class="btn-text">
            <i class="pi pi-refresh"></i>
            Clear & Start Over
          </button>
        </div>

        <div class="chat-messages" ref="messagesContainer">
          <div
            v-for="msg in messages"
            :key="msg.id"
            :class="['message-bubble', msg.role]"
          >
            <div class="message-content">{{ msg.content }}</div>
            <div class="message-timestamp">
              {{ formatTime(msg.timestamp) }}
            </div>
          </div>

          <div v-if="isProcessing" class="message-bubble assistant processing">
            <i class="pi pi-spin pi-spinner"></i>
            Thinking...
          </div>
        </div>

        <div class="chat-input-area">
          <textarea
            v-model="userInput"
            placeholder="Example: Create an Incident entity with lifecycle and assignment capabilities"
            @keydown.enter.exact="handleSend"
            @keydown.enter.shift.prevent="userInput += '\n'"
            :disabled="isProcessing"
            rows="3"
          />
          <button
            @click="handleSend"
            :disabled="!userInput.trim() || isProcessing"
            class="btn-primary"
          >
            <i class="pi pi-send"></i>
            Send
          </button>
        </div>
      </div>

      <!-- Right Panel: Draft Preview (60%) -->
      <div class="draft-panel">
        <div v-if="currentDraft" class="draft-content">
          <!-- What I Heard Section -->
          <div class="what-i-heard-section">
            <h3>
              <i class="pi pi-check-circle"></i>
              What I Heard (Explicit Specifications)
            </h3>
            <p class="section-description">
              These values were explicitly stated by you and will not be changed
            </p>

            <div class="spec-list">
              <div class="spec-item">
                <strong>Entity Name:</strong>
                {{ currentDraft.what_i_heard.entity_name }}
                <span class="badge explicit">as specified by you</span>
              </div>

              <div
                v-if="currentDraft.what_i_heard.explicit_fields?.length"
                class="spec-item"
              >
                <strong>Explicit Fields:</strong>
                <ul>
                  <li
                    v-for="field in currentDraft.what_i_heard.explicit_fields"
                    :key="field.name"
                  >
                    {{ field.name }}
                    <span class="badge explicit">as specified</span>
                  </li>
                </ul>
              </div>

              <div
                v-if="currentDraft.what_i_heard.explicit_capabilities?.length"
                class="spec-item"
              >
                <strong>Explicit Capabilities:</strong>
                <ul>
                  <li
                    v-for="cap in currentDraft.what_i_heard.explicit_capabilities"
                    :key="cap"
                  >
                    {{ cap }}
                    <span class="badge explicit">as specified</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- What I Plan Section -->
          <div class="what-i-plan-section">
            <h3>
              <i class="pi pi-file"></i>
              What I Plan (Complete Proposal)
            </h3>
            <p class="section-description">
              Full entity structure including inferred values
            </p>

            <ManifestPreview
              :manifest="currentDraft.what_i_plan"
              :show-inferred-labels="true"
            />
          </div>
        </div>

        <div v-else class="empty-draft-state">
          <i class="pi pi-comments text-5xl text-gray-400 mb-4"></i>
          <p class="text-xl text-gray-600">
            Start a conversation to see the AI's proposal
          </p>
          <p class="text-sm text-gray-500 mt-2">
            I'll show you what I heard and what I plan to create
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="action-buttons">
        <button @click="$emit('close')" class="btn-secondary">
          <i class="pi pi-times"></i>
          Cancel
        </button>

        <button
          @click="switchToManual"
          :disabled="!currentDraft"
          class="btn-tertiary"
        >
          <i class="pi pi-pencil"></i>
          Switch to Manual Editor
        </button>

        <button
          @click="submitDraft"
          :disabled="!canSubmit"
          class="btn-primary"
        >
          <i class="pi pi-check"></i>
          Submit to Pipeline
        </button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Dialog from 'primevue/dialog'
import { useAIChat } from '@/composables/useAIChat'

const emit = defineEmits(['close'])
const router = useRouter()
const toast = useToast()

const {
  messages,
  currentDraft,
  isProcessing,
  error,
  sendMessage,
  clearConversation,
  detectConfirmation
} = useAIChat()

const userInput = ref('')
const messagesContainer = ref<HTMLElement>()

const canSubmit = computed(() => {
  return currentDraft.value !== null && !isProcessing.value
})

async function handleSend() {
  if (!userInput.value.trim() || isProcessing.value) return

  const message = userInput.value.trim()
  userInput.value = ''

  await sendMessage(message)

  // Auto-scroll to bottom
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function switchToManual() {
  if (!currentDraft.value) return

  // Extract data from AIR
  const prefillData = {
    entityName: currentDraft.value.what_i_plan.entity.name,
    namespace: currentDraft.value.what_i_plan.entity.namespace,
    description: currentDraft.value.what_i_plan.entity.description || '',
    fields: currentDraft.value.what_i_plan.entity.fields,
    capabilities: currentDraft.value.what_i_plan.entity.capabilities
  }

  // Store in sessionStorage for manual wizard to pick up
  sessionStorage.setItem('prefillManifest', JSON.stringify(prefillData))

  emit('close')
  router.push('/manifests/new?prefill=true')

  toast.add({
    severity: 'info',
    summary: 'Switched to Manual Editor',
    detail: 'Your draft has been loaded into the manual editor',
    life: 3000
  })
}

async function submitDraft() {
  if (!currentDraft.value) return

  try {
    const response = await fetch('/api/pipeline', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        type: 'create-air',
        air: currentDraft.value
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Submission failed')
    }

    toast.add({
      severity: 'success',
      summary: 'Manifest Submitted',
      detail: 'Your AI-generated manifest has been submitted to the pipeline',
      life: 3000
    })

    emit('close')
    router.push('/reviews')

  } catch (e) {
    toast.add({
      severity: 'error',
      summary: 'Submission Failed',
      detail: e instanceof Error ? e.message : 'Failed to submit manifest',
      life: 5000
    })
  }
}

function formatTime(timestamp: Date): string {
  return timestamp.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Watch for errors
watch(error, (newError) => {
  if (newError) {
    toast.add({
      severity: 'error',
      summary: 'Chat Error',
      detail: newError,
      life: 5000
    })
  }
})
</script>

<style scoped>
.ai-creation-layout {
  display: flex;
  gap: 1.5rem;
  height: calc(90vh - 150px);
}

.chat-panel {
  flex: 0 0 40%;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--color-gray-200);
  padding-right: 1.5rem;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message-bubble {
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  max-width: 85%;
}

.message-bubble.user {
  align-self: flex-end;
  background: var(--color-primary-500);
  color: white;
}

.message-bubble.assistant {
  align-self: flex-start;
  background: var(--color-gray-100);
  color: var(--color-gray-900);
}

.draft-panel {
  flex: 1;
  overflow-y: auto;
}

.what-i-heard-section {
  border: 2px solid var(--color-blue-500);
  background: var(--color-blue-50);
  padding: 1.5rem;
  border-radius: 0.5rem;
  margin-bottom: 1.5rem;
}

.what-i-plan-section {
  border: 1px solid var(--color-gray-300);
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
}

.badge.explicit {
  background: var(--color-blue-100);
  color: var(--color-blue-700);
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
}
</style>
```

---

## Validation Implementation

### Client-Side Validation (Immediate Feedback)

Implemented in `src/web/src/utils/validation.ts`:

**Entity Name Validation:**
- Format: `^[A-Z][a-zA-Z0-9_]*$` (PascalCase)
- Reserved names check
- Provides suggestions when reserved name detected
- Real-time feedback (debounced 300ms)

**Field Name Validation:**
- Format: `^[a-z][a-z0-9_]*$` (snake_case)
- Reserved names check (id, created_at, etc.)
- Duplicate detection within entity
- Type-specific validation (choice needs options, reference needs target)

**Namespace Validation:**
- Format: `^[a-z][a-z0-9-]*$` (lowercase with hyphens)
- Platform namespace exclusion (cohesive, system)

**Capability Conflict Detection:**
- Simple conflict matrix lookup
- Immediate visual feedback when conflict selected
- Warning messages with explanation

**Validation Display:**
- Inline errors (red border + message below field)
- PrimeVue InlineMessage component for consistency
- All errors shown simultaneously
- Disable "Next" button until resolved
- Never clear user input when showing errors

### Server-Side Validation (Final Authority)

After pipeline submission, server runs all 18 validators:

1. `no_destructive_patterns`
2. `no_privilege_escalation`
3. `no_sensitive_data_exposure`
4. `required_fields_present`
5. `lifecycle_coherence`
6. `references_exist`
7. `capabilities_allowed`
8. `entity_name_valid`
9. `field_names_valid`
10. `field_types_valid`
11. `capability_conflicts`
12. `audit_fields_present`
13. `tenant_isolation`
14. `intent_fidelity`
15. `manifest_schema`
16. `version_compatibility`
17. `rollback_safe`
18. `code_location_separation`

**Results Display:**
- ValidationCheckList component in Step 4
- Each check shows: icon, name, status, details
- Failed checks prevent submission
- Click failed check to jump to relevant step
- Expandable details for complex checks

---

## Data Flow & API Integration

### Manual Wizard Flow

```
User fills Step 1
  ↓
validateEntityName() → errors displayed inline
  ↓
User clicks Next → currentStep++ → Step 2 rendered
  ↓
User adds fields → addField() → fields array updated
  ↓
validateFieldName() → errors displayed
  ↓
User clicks Next → Step 3 rendered
  ↓
User selects capabilities → checkCapabilityConflicts()
  ↓
User clicks Next → Step 4 rendered → manifest preview
  ↓
User clicks Submit → POST /api/pipeline
  ↓
Server validates (18 checks) → returns results
  ↓
Success → navigate to /reviews + toast
Failure → display errors in Step 4 → allow back navigation
```

### AI-Assisted Flow

```
User types message
  ↓
POST /api/agent/chat (via @cohesive/mcp)
  ↓
Server returns AIR (what_i_heard + what_i_plan)
  ↓
Frontend parses → updates currentDraft
  ↓
Draft panel re-renders with preview
  ↓
User continues conversation OR says "confirm"
  ↓
User clicks Submit → POST /api/pipeline with AIR
  ↓
Same validation flow as manual
```

### API Endpoints

**Chat (via @cohesive/mcp):**
```
POST /api/agent/chat
Body: { message: string, conversationId?: string }
Response: { air: AIR, message: string }
```

**Pipeline Submission:**
```
POST /api/pipeline
Body:
  { type: 'create', manifest: ManifestPayload }
  OR
  { type: 'create-air', air: AIR }
Response:
  { pipelineId: string, validationResults: ValidationResult[] }
```

**Pattern Library (existing from Phase 2):**
```
GET /api/patterns
Response: { data: Pattern[] }
```

### Switch to Manual Feature

When user clicks "Switch to Manual" in AI flow:
1. Extract data from `currentDraft.what_i_plan`
2. Store in sessionStorage as `prefillManifest`
3. Navigate to `/manifests/new?prefill=true`
4. Wizard checks query param and sessionStorage
5. Pre-fills all fields with AIR data
6. User can review/edit before submission
7. Show toast: "Draft loaded from AI conversation"

---

## Error Handling & Edge Cases

### Client-Side Error Handling

**Validation Errors:**
- Display inline with field (red border + message)
- Use PrimeVue InlineMessage for consistency
- Show all errors simultaneously
- Disable progression until resolved
- Preserve user input (never clear fields)

**Network Errors:**
- Catch fetch failures
- Show toast notification with error message
- Provide retry action
- Don't lose form state

**Timeout Handling:**
- Chat requests timeout after 30 seconds
- Show: "This is taking longer than expected..."
- Allow user to cancel and retry
- Don't block UI during long requests

### Server Validation Failures

**Display in Step 4:**
- ValidationCheckList component shows all 18 checks
- Failed checks highlighted with red icon and message
- Each failure shows: reason + suggestion (if available)
- "Back to Step X" links to fix issues
- Form data preserved during back navigation

### Edge Cases

**1. Empty Capability Configuration:**
- User selects "lifecycle" but no states configured
- Show warning: "Lifecycle requires at least 2 states"
- Don't block client-side (server will validate)
- Highlight in validation results if server rejects

**2. Duplicate Field Names:**
- User adds field "title" twice
- Show error on second field: "Field name 'title' already exists"
- Highlight both duplicate fields
- Prevent Next button until resolved

**3. Namespace Creation:**
- User selects "Create New..." in dropdown
- Show inline text input
- Validate format on blur (lowercase, hyphens only)
- Add to namespace list if valid

**4. AI Chat Timeout:**
- MCP server takes >30 seconds
- Show spinner with "Thinking..."
- After 30s: "This is taking longer than expected. Cancel?"
- Provide cancel button to abort request

**5. Switch to Manual with Complex AIR:**
- AI proposed entity with 20+ fields
- Pre-fill wizard with all fields
- Show warning toast: "Loaded 20 fields from AI draft"
- Allow user to remove unwanted fields in Step 2

**6. Browser Refresh During Wizard:**
- User on Step 3, refreshes browser
- All data lost (in-memory only by design)
- Show alert on page load: "Your draft was lost. Start over?"
- Provide "Create New" and "Go Back" options

**7. Reserved Name with Suggestions:**
- User enters "User" as entity name
- Show error: "'User' is reserved"
- Display clickable suggestions: "AppUser", "UserRecord", "SystemUser"
- Click suggestion auto-fills field

**8. Capability Conflict Selection:**
- User selects "approval" then tries "escalation"
- "escalation" checkbox becomes disabled
- Show tooltip: "Cannot combine escalation with approval"
- Provide info icon with full explanation

---

## Testing Strategy

### TDD Approach (Following Phase 2)

For each component/composable:
1. Write failing test
2. Run test to verify failure
3. Implement minimal code to pass
4. Verify test passes
5. Commit with message following Phase 2 pattern

### Test Coverage Breakdown

**Composable Tests (~15 tests)**

`useManifestWizard.spec.ts`:
- Should initialize with step 1
- Should not proceed to step 2 with invalid entity name
- Should proceed to step 2 with valid data
- Should add field to fields array
- Should remove field by index
- Should validate required fields in step 2
- Should detect capability conflicts in step 3
- Should generate manifest preview in step 4
- Should submit manifest to pipeline
- Should handle submission errors

`useAIChat.spec.ts`:
- Should send message and update history
- Should parse AIR from response
- Should update currentDraft when AIR received
- Should detect confirmation keywords
- Should clear conversation

**Validation Tests (~10 tests)**

`validation.spec.ts`:
- validateEntityName: reject empty
- validateEntityName: reject lowercase start
- validateEntityName: reject reserved names
- validateEntityName: accept valid PascalCase
- validateEntityName: provide suggestions
- validateFieldName: reject reserved names
- validateFieldName: detect duplicates
- checkCapabilityConflicts: detect approval+escalation
- checkCapabilityConflicts: allow compatible capabilities
- validateNamespace: enforce format

**Component Tests (~20-25 tests)**

`StepIndicator.spec.ts`:
- Should render step labels
- Should highlight current step
- Should show completed checkmarks

`FieldBuilder.spec.ts`:
- Should render field inputs
- Should emit update on change
- Should show type-specific options
- Should emit delete event

`Step1BasicInfo.spec.ts`:
- Should render entity name input
- Should emit update on input change
- Should display validation error
- Should show suggestions for reserved names
- Should validate namespace format

`Step2Fields.spec.ts`:
- Should render field list
- Should add new field
- Should remove field
- Should validate field names
- Should show type-specific options

`Step3Capabilities.spec.ts`:
- Should render capability cards
- Should detect conflicts
- Should show configuration panels
- Should emit selection changes

`Step4Review.spec.ts`:
- Should display manifest preview
- Should show validation results
- Should disable submit with failed checks

`CreateManuallyView.spec.ts`:
- Should render step 1 initially
- Should navigate between steps
- Should prevent advancing with errors
- Should submit manifest successfully
- Should handle submission errors

`CreateWithAIModal.spec.ts`:
- Should render chat interface
- Should send message
- Should display AI response
- Should update draft preview
- Should detect confirmation
- Should submit AIR to pipeline
- Should switch to manual with prefill

**Integration Tests (~5 tests)**

`wizard-flow.spec.ts`:
- Should complete full manual wizard flow
- Should validate at each step
- Should submit and navigate to reviews

`ai-flow.spec.ts`:
- Should complete AI conversation and submit
- Should switch to manual with data preserved

**Target: ~45-50 tests total**

---

## Implementation Plan

### Task 1: Validation Utilities
**Files:**
- `src/web/src/utils/validation.ts`
- `src/web/src/utils/__tests__/validation.spec.ts`

**Deliverables:**
- Reserved name constants
- Validation functions with tests
- ~10 tests passing

**Estimated: 1-2 hours**

---

### Task 2: useManifestWizard Composable
**Files:**
- `src/web/src/composables/useManifestWizard.ts`
- `src/web/src/composables/__tests__/useManifestWizard.spec.ts`

**Deliverables:**
- State management (steps, entity data, fields, capabilities)
- Navigation methods (nextStep, prevStep)
- Validation logic per step
- Submission method
- ~10 tests passing

**Estimated: 2-3 hours**

---

### Task 3: Reusable Wizard Components
**Files:**
- `src/web/src/components/StepIndicator.vue` + test
- `src/web/src/components/FieldBuilder.vue` + test
- `src/web/src/components/CapabilityCard.vue` + test
- `src/web/src/components/ManifestPreview.vue` + test
- `src/web/src/components/ValidationCheckList.vue` + test

**Deliverables:**
- 5 reusable components
- ~10-12 tests (2-3 per component)

**Estimated: 3-4 hours**

---

### Task 4: Wizard Step Components
**Files:**
- `src/web/src/components/Step1BasicInfo.vue` + test
- `src/web/src/components/Step2Fields.vue` + test
- `src/web/src/components/Step3Capabilities.vue` + test
- `src/web/src/components/Step4Review.vue` + test

**Deliverables:**
- 4 step components
- ~12 tests (3 per component)

**Estimated: 4-5 hours**

---

### Task 5: CreateManuallyView Integration
**Files:**
- `src/web/src/views/CreateManuallyView.vue` + test

**Deliverables:**
- Wizard container with step management
- Navigation footer
- Submission handling
- ~5 integration tests

**Estimated: 2-3 hours**

---

### Task 6: AI Chat Integration
**Files:**
- `src/web/src/composables/useAIChat.ts` + test

**Deliverables:**
- MCP integration
- Message handling
- AIR parsing
- Confirmation detection
- ~5 tests

**Estimated: 2-3 hours**

---

### Task 7: CreateWithAIModal Component
**Files:**
- `src/web/src/views/CreateWithAIModal.vue` + test

**Deliverables:**
- Two-panel layout
- Chat interface
- Draft preview (what_i_heard + what_i_plan)
- Switch to manual functionality
- ~8 tests

**Estimated: 4-5 hours**

---

### Task 8: Route Integration
**Files:**
- `src/web/src/router.ts` (update)
- Navigation links in Dashboard.vue and ManifestsView.vue (update)

**Deliverables:**
- `/manifests/new` route
- `/manifests/new/ai` route (or modal trigger)
- Updated navigation buttons
- ~2 tests

**Estimated: 1 hour**

---

### Task 9: E2E Testing & Polish
**Files:**
- Integration tests
- Accessibility improvements
- Error handling refinement

**Deliverables:**
- Full flow integration tests
- Keyboard navigation
- Screen reader support
- Performance check

**Estimated: 2-3 hours**

---

## Total Estimated Effort

**Tasks 1-9: ~20-28 hours**

**Breakdown:**
- Composables & utilities: ~5-8 hours
- Components: ~10-14 hours
- Integration & testing: ~5-6 hours

**Tests: ~45-50 total**

---

## Success Criteria

✅ **Functional Requirements:**
- Manual wizard completes full flow (4 steps)
- AI chat generates valid AIR drafts
- Both paths submit to pipeline successfully
- Validation catches errors at appropriate points
- Switch to manual preserves AI draft data

✅ **Technical Requirements:**
- All tests passing (~45-50 tests)
- No TypeScript errors
- Hybrid validation working (client + server)
- MCP integration functional
- Error handling comprehensive

✅ **UX Requirements:**
- Instant feedback on validation errors
- Clear error messages with suggestions
- Smooth step navigation
- Draft preview updates reactively
- Loading states for async operations

✅ **Code Quality:**
- Follows Phase 2 patterns (composables, TDD)
- Reusable components extracted
- Type-safe throughout
- Git history clean with descriptive commits
- Design system patterns followed

---

## Next Steps

After Phase 3 completion:

**Phase 4: Review System**
- ReviewsView.vue (pending review queue)
- ReviewDetailView.vue (full-page review experience)
- Approval/rejection workflow
- Pipeline status monitoring

**Phase 5: Polish & Testing**
- Comprehensive integration tests
- Accessibility audit
- Performance optimization
- User documentation
- Production deployment

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
**Authors:** Platform Team (Claude + User)
**Status:** Approved - Ready for Implementation
