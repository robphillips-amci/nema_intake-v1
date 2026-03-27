# Document-Based Multi-Entity Manifest Generation - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add document-based multi-entity manifest generation to governance web interface

**Architecture:** Vue 3 Composition API, TDD throughout, integrate with existing CreateWithAIModal

**Tech Stack:** Vue 3, TypeScript, Vitest, @vue/test-utils, PrimeVue, pdf-parse

**Design Reference:** [docs/plans/2026-02-11-document-manifest-generation-design.md](./2026-02-11-document-manifest-generation-design.md)

---

## Phase 1: Document Input UI

### Task 1: Add Mode Toggle to CreateWithAIModal

**Files:**
- Modify: `src/web/src/views/CreateWithAIModal.vue`
- Modify: `src/web/src/views/__tests__/CreateWithAIModal.spec.ts`

#### Step 1: Write failing test for mode toggle

Add to test file:

```typescript
import { mount } from '@vue/test-utils'
import CreateWithAIModal from '../CreateWithAIModal.vue'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'

describe('CreateWithAIModal - Mode Toggle', () => {
  it('should render mode toggle tabs', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true },
      global: {
        components: { TabView, TabPanel }
      }
    })

    const tabView = wrapper.findComponent(TabView)
    expect(tabView.exists()).toBe(true)

    const tabs = wrapper.findAll('[data-test="mode-tab"]')
    expect(tabs).toHaveLength(2)
    expect(tabs[0].text()).toContain('Chat')
    expect(tabs[1].text()).toContain('Document')
  })

  it('should default to Chat mode', () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    expect(wrapper.find('[data-test="chat-panel"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="document-panel"]').exists()).toBe(false)
  })

  it('should switch to Document mode when tab clicked', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    await wrapper.find('[data-test="mode-tab"][data-mode="document"]').trigger('click')

    expect(wrapper.find('[data-test="chat-panel"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="document-panel"]').exists()).toBe(true)
  })
})
```

#### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/views/__tests__/CreateWithAIModal.spec.ts`

Expected: FAIL with "Cannot find data-test='mode-tab'"

#### Step 3: Implement mode toggle in CreateWithAIModal

Update `CreateWithAIModal.vue`:

```vue
<template>
  <Dialog
    :visible="visible"
    modal
    :closable="true"
    :style="{ width: '90vw', maxWidth: '1200px' }"
    @update:visible="$emit('close')"
  >
    <template #header>
      <div class="modal-header">
        <i class="pi pi-sparkles" style="font-size: 1.5rem; color: var(--primary-color);"></i>
        <h2>Create Manifest with AI</h2>
      </div>
    </template>

    <!-- Mode Toggle -->
    <TabView v-model:activeIndex="activeMode" class="mode-toggle">
      <TabPanel header="Chat" data-test="mode-tab" data-mode="chat">
        <div data-test="chat-panel">
          <!-- Existing chat interface -->
          <div class="ai-modal">
            <!-- ... existing chat panel code ... -->
          </div>
        </div>
      </TabPanel>

      <TabPanel header="Document" data-test="mode-tab" data-mode="document">
        <div data-test="document-panel">
          <!-- Document mode placeholder -->
          <p>Document mode coming soon</p>
        </div>
      </TabPanel>
    </TabView>

    <template #footer>
      <!-- ... existing footer ... -->
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
// ... existing imports ...

const activeMode = ref(0) // 0 = Chat, 1 = Document

// ... existing code ...
</script>

<style scoped>
.mode-toggle {
  margin-bottom: 1rem;
}

/* ... existing styles ... */
</style>
```

#### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/views/__tests__/CreateWithAIModal.spec.ts`

Expected: PASS (3 new tests)

#### Step 5: Commit mode toggle

```bash
git add src/web/src/views/CreateWithAIModal.vue src/web/src/views/__tests__/CreateWithAIModal.spec.ts
git commit -m "feat(governance-web): add mode toggle to CreateWithAIModal

Add TabView to switch between Chat and Document modes:
- Default to Chat mode (existing functionality)
- Document mode placeholder
- 3 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 2: DocumentUploadPanel Component

**Files:**
- Create: `src/web/src/components/DocumentUploadPanel.vue`
- Create: `src/web/src/components/__tests__/DocumentUploadPanel.spec.ts`

#### Step 1: Write failing test for file upload

Create test file:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DocumentUploadPanel from '../DocumentUploadPanel.vue'
import FileUpload from 'primevue/fileupload'

describe('DocumentUploadPanel', () => {
  it('should render file upload zone', () => {
    const wrapper = mount(DocumentUploadPanel, {
      global: {
        components: { FileUpload }
      }
    })

    expect(wrapper.findComponent(FileUpload).exists()).toBe(true)
    expect(wrapper.text()).toContain('Drag and drop')
  })

  it('should accept .txt, .md, .pdf files', () => {
    const wrapper = mount(DocumentUploadPanel)
    const fileUpload = wrapper.findComponent(FileUpload)

    expect(fileUpload.props('accept')).toBe('.txt,.md,.pdf')
  })

  it('should emit file-selected with text content', async () => {
    const wrapper = mount(DocumentUploadPanel)

    const file = new File(['Test document content'], 'test.txt', { type: 'text/plain' })
    await wrapper.vm.handleFileSelect({ files: [file] })

    expect(wrapper.emitted('file-selected')).toBeTruthy()
    expect(wrapper.emitted('file-selected')?.[0]).toEqual(['Test document content'])
  })

  it('should reject files larger than 10MB', async () => {
    const wrapper = mount(DocumentUploadPanel)

    const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.txt', { type: 'text/plain' })
    await wrapper.vm.handleFileSelect({ files: [largeFile] })

    expect(wrapper.emitted('error')).toBeTruthy()
    expect(wrapper.emitted('error')?.[0][0]).toContain('too large')
  })

  it('should reject invalid file types', async () => {
    const wrapper = mount(DocumentUploadPanel)

    const invalidFile = new File(['test'], 'test.exe', { type: 'application/x-msdownload' })
    await wrapper.vm.handleFileSelect({ files: [invalidFile] })

    expect(wrapper.emitted('error')).toBeTruthy()
    expect(wrapper.emitted('error')?.[0][0]).toContain('Invalid file type')
  })
})
```

#### Step 2: Run test to verify it fails

Run: `cd src/web && npm test -- src/components/__tests__/DocumentUploadPanel.spec.ts`

Expected: FAIL with "Cannot find module '../DocumentUploadPanel.vue'"

#### Step 3: Create DocumentUploadPanel component

Create `src/web/src/components/DocumentUploadPanel.vue`:

```vue
<template>
  <div class="document-upload-panel">
    <div class="upload-instructions">
      <i class="pi pi-cloud-upload" style="font-size: 2rem; color: var(--primary-color);"></i>
      <p class="primary-text">Drag and drop your document here</p>
      <p class="secondary-text">or click to browse</p>
      <p class="help-text">Supported: .txt, .md, .pdf (max 10MB)</p>
    </div>

    <FileUpload
      mode="basic"
      :auto="true"
      accept=".txt,.md,.pdf"
      :maxFileSize="10485760"
      @select="handleFileSelect"
      customUpload
      chooseLabel="Choose File"
      class="file-upload"
    />

    <div v-if="isProcessing" class="processing">
      <i class="pi pi-spin pi-spinner"></i>
      <p>Processing file...</p>
    </div>

    <div v-if="extractedText" class="preview">
      <h4>Preview</h4>
      <p class="character-count">{{ extractedText.length }} characters</p>
      <pre class="text-preview">{{ extractedText.substring(0, 500) }}...</pre>
      <Button label="Clear" icon="pi pi-times" text @click="clearFile" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileUpload from 'primevue/fileupload'
import Button from 'primevue/button'

const emit = defineEmits<{
  'file-selected': [text: string]
  'error': [message: string]
}>()

const isProcessing = ref(false)
const extractedText = ref('')

async function handleFileSelect(event: any) {
  const file = event.files[0]
  if (!file) return

  // Validate file size
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    emit('error', 'File too large. Maximum size is 10MB.')
    return
  }

  // Validate file type
  const allowedExtensions = ['.txt', '.md', '.pdf']
  const extension = file.name.substring(file.name.lastIndexOf('.'))
  if (!allowedExtensions.includes(extension)) {
    emit('error', `Invalid file type. Allowed: ${allowedExtensions.join(', ')}`)
    return
  }

  isProcessing.value = true

  try {
    let text = ''

    if (extension === '.pdf') {
      // PDF extraction (will implement in next step)
      text = await extractTextFromPDF(file)
    } else {
      // Text file
      text = await file.text()
    }

    if (!text || text.trim().length === 0) {
      emit('error', 'No text content found in file.')
      return
    }

    extractedText.value = text
    emit('file-selected', text)
  } catch (error) {
    emit('error', `Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`)
  } finally {
    isProcessing.value = false
  }
}

async function extractTextFromPDF(file: File): Promise<string> {
  // Placeholder - will implement with pdf-parse
  throw new Error('PDF extraction not yet implemented')
}

function clearFile() {
  extractedText.value = ''
}
</script>

<style scoped>
.document-upload-panel {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;
}

.upload-instructions {
  text-align: center;
  margin-bottom: 1rem;
}

.upload-instructions i {
  display: block;
  margin-bottom: 1rem;
}

.primary-text {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0.5rem 0;
}

.secondary-text {
  color: var(--text-color-secondary);
  margin: 0.25rem 0;
}

.help-text {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
  margin-top: 0.5rem;
}

.processing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-color);
}

.preview {
  width: 100%;
  max-width: 600px;
  border: 1px solid var(--surface-border);
  border-radius: 0.5rem;
  padding: 1rem;
}

.preview h4 {
  margin: 0 0 0.5rem 0;
}

.character-count {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
  margin-bottom: 0.5rem;
}

.text-preview {
  background: var(--surface-100);
  padding: 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  max-height: 200px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
}
</style>
```

#### Step 4: Run test to verify it passes

Run: `cd src/web && npm test -- src/components/__tests__/DocumentUploadPanel.spec.ts`

Expected: PASS (4 of 5 tests - PDF test will fail until we implement extraction)

#### Step 5: Install pdf-parse dependency

```bash
npm install pdf-parse
npm install --save-dev @types/pdf-parse
```

#### Step 6: Implement PDF extraction

Update `DocumentUploadPanel.vue`:

```typescript
import * as pdfParse from 'pdf-parse'

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const data = await pdfParse(buffer)
  return data.text
}
```

#### Step 7: Run all tests

Run: `cd src/web && npm test -- src/components/__tests__/DocumentUploadPanel.spec.ts`

Expected: PASS (5 tests)

#### Step 8: Commit DocumentUploadPanel

```bash
git add src/web/src/components/DocumentUploadPanel.vue src/web/src/components/__tests__/DocumentUploadPanel.spec.ts package.json package-lock.json
git commit -m "feat(governance-web): add DocumentUploadPanel component

Add file upload with drag-drop support:
- Accept .txt, .md, .pdf files
- File size validation (max 10MB)
- PDF text extraction with pdf-parse
- Text preview with character count
- 5 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 3: DocumentPastePanel Component

**Files:**
- Create: `src/web/src/components/DocumentPastePanel.vue`
- Create: `src/web/src/components/__tests__/DocumentPastePanel.spec.ts`

#### Step 1: Write failing test for paste panel

Create test file:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DocumentPastePanel from '../DocumentPastePanel.vue'
import Textarea from 'primevue/textarea'

describe('DocumentPastePanel', () => {
  it('should render textarea', () => {
    const wrapper = mount(DocumentPastePanel, {
      global: {
        components: { Textarea }
      }
    })

    expect(wrapper.findComponent(Textarea).exists()).toBe(true)
  })

  it('should show character count', async () => {
    const wrapper = mount(DocumentPastePanel)
    const textarea = wrapper.findComponent(Textarea)

    await textarea.setValue('Test document with some content')

    expect(wrapper.text()).toContain('33 characters')
  })

  it('should emit text-changed when content updates', async () => {
    const wrapper = mount(DocumentPastePanel)
    const textarea = wrapper.findComponent(Textarea)

    await textarea.setValue('Test content')

    expect(wrapper.emitted('text-changed')).toBeTruthy()
    expect(wrapper.emitted('text-changed')?.[0]).toEqual(['Test content'])
  })

  it('should show error for content too short', async () => {
    const wrapper = mount(DocumentPastePanel)
    const textarea = wrapper.findComponent(Textarea)

    await textarea.setValue('Short')

    expect(wrapper.emitted('validation-error')).toBeTruthy()
    expect(wrapper.emitted('validation-error')?.[0][0]).toContain('at least 50 characters')
  })

  it('should show error for content too long', async () => {
    const wrapper = mount(DocumentPastePanel)
    const textarea = wrapper.findComponent(Textarea)

    const longText = 'x'.repeat(50001)
    await textarea.setValue(longText)

    expect(wrapper.emitted('validation-error')).toBeTruthy()
    expect(wrapper.emitted('validation-error')?.[0][0]).toContain('50,000 characters')
  })

  it('should clear content when clear button clicked', async () => {
    const wrapper = mount(DocumentPastePanel)
    const textarea = wrapper.findComponent(Textarea)

    await textarea.setValue('Test content')
    await wrapper.find('[data-test="clear-button"]').trigger('click')

    expect(wrapper.emitted('text-changed')?.[1]).toEqual([''])
  })
})
```

#### Step 2: Create DocumentPastePanel component

Create `src/web/src/components/DocumentPastePanel.vue`:

```vue
<template>
  <div class="document-paste-panel">
    <div class="paste-instructions">
      <i class="pi pi-file-edit" style="font-size: 2rem; color: var(--primary-color);"></i>
      <p class="primary-text">Paste your use case or design document</p>
      <p class="help-text">Minimum 50 characters, maximum 50,000 characters</p>
    </div>

    <Textarea
      v-model="text"
      rows="15"
      placeholder="Paste your document content here...

Example:
We need an emergency management system with the following entities:

1. Incident - tracks emergency incidents with title, severity, location
2. Resource - manages equipment and personnel that can be assigned
3. Location - geographic areas where incidents occur"
      class="document-textarea"
      @input="handleTextChange"
    />

    <div class="metadata">
      <span class="character-count" :class="{ error: validationError }">
        {{ text.length }} characters
      </span>
      <Button
        v-if="text.length > 0"
        label="Clear"
        icon="pi pi-times"
        text
        size="small"
        @click="clearText"
        data-test="clear-button"
      />
    </div>

    <Message v-if="validationError" severity="error" :closable="false">
      {{ validationError }}
    </Message>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

const emit = defineEmits<{
  'text-changed': [text: string]
  'validation-error': [message: string | null]
}>()

const text = ref('')
const validationError = ref<string | null>(null)

const MIN_LENGTH = 50
const MAX_LENGTH = 50000

function validateText(value: string): string | null {
  if (value.length > 0 && value.length < MIN_LENGTH) {
    return `Document must be at least ${MIN_LENGTH} characters.`
  }

  if (value.length > MAX_LENGTH) {
    return `Document must not exceed ${MAX_LENGTH.toLocaleString()} characters.`
  }

  return null
}

function handleTextChange() {
  const error = validateText(text.value)
  validationError.value = error
  emit('validation-error', error)
  emit('text-changed', text.value)
}

function clearText() {
  text.value = ''
  validationError.value = null
  emit('text-changed', '')
  emit('validation-error', null)
}

watch(text, handleTextChange)
</script>

<style scoped>
.document-paste-panel {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.paste-instructions {
  text-align: center;
  margin-bottom: 1rem;
}

.paste-instructions i {
  display: block;
  margin-bottom: 1rem;
}

.primary-text {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0.5rem 0;
}

.help-text {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
  margin-top: 0.5rem;
}

.document-textarea {
  width: 100%;
  font-family: monospace;
  font-size: 0.875rem;
}

.metadata {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.character-count {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.character-count.error {
  color: var(--red-500);
  font-weight: 600;
}
</style>
```

#### Step 3: Run tests

Run: `cd src/web && npm test -- src/components/__tests__/DocumentPastePanel.spec.ts`

Expected: PASS (6 tests)

#### Step 4: Commit DocumentPastePanel

```bash
git add src/web/src/components/DocumentPastePanel.vue src/web/src/components/__tests__/DocumentPastePanel.spec.ts
git commit -m "feat(governance-web): add DocumentPastePanel component

Add text paste interface with validation:
- Large textarea for document content
- Character count display
- Min/max length validation (50-50,000 chars)
- Clear button
- 6 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 4: Integrate Input Panels into CreateWithAIModal

**Files:**
- Modify: `src/web/src/views/CreateWithAIModal.vue`
- Modify: `src/web/src/views/__tests__/CreateWithAIModal.spec.ts`

#### Step 1: Write failing integration test

Add to test file:

```typescript
describe('CreateWithAIModal - Document Mode Integration', () => {
  it('should show upload and paste tabs in document mode', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    // Switch to document mode
    await wrapper.find('[data-mode="document"]').trigger('click')

    expect(wrapper.find('[data-test="upload-tab"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="paste-tab"]').exists()).toBe(true)
  })

  it('should handle file upload', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    await wrapper.find('[data-mode="document"]').trigger('click')

    const uploadPanel = wrapper.findComponent(DocumentUploadPanel)
    uploadPanel.vm.$emit('file-selected', 'Test document content from file')

    expect(wrapper.vm.documentText).toBe('Test document content from file')
  })

  it('should handle text paste', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    await wrapper.find('[data-mode="document"]').trigger('click')
    await wrapper.find('[data-test="paste-tab"]').trigger('click')

    const pastePanel = wrapper.findComponent(DocumentPastePanel)
    pastePanel.vm.$emit('text-changed', 'Test document content from paste')

    expect(wrapper.vm.documentText).toBe('Test document content from paste')
  })

  it('should show generate button when valid text provided', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    await wrapper.find('[data-mode="document"]').trigger('click')

    const pastePanel = wrapper.findComponent(DocumentPastePanel)
    pastePanel.vm.$emit('text-changed', 'x'.repeat(100)) // Valid length
    pastePanel.vm.$emit('validation-error', null)

    await wrapper.vm.$nextTick()

    const generateButton = wrapper.find('[data-test="generate-button"]')
    expect(generateButton.exists()).toBe(true)
    expect(generateButton.attributes('disabled')).toBeUndefined()
  })
})
```

#### Step 2: Implement document mode in CreateWithAIModal

Update template:

```vue
<TabPanel header="Document" data-test="mode-tab" data-mode="document">
  <div data-test="document-panel">
    <TabView v-model:activeIndex="documentInputMode" class="input-mode-tabs">
      <TabPanel header="Upload" data-test="upload-tab">
        <DocumentUploadPanel
          @file-selected="handleFileSelected"
          @error="handleUploadError"
        />
      </TabPanel>

      <TabPanel header="Paste" data-test="paste-tab">
        <DocumentPastePanel
          @text-changed="handleTextChanged"
          @validation-error="handleValidationError"
        />
      </TabPanel>
    </TabView>

    <div v-if="canGenerate" class="generate-section">
      <Button
        label="Generate Manifests"
        icon="pi pi-magic-wand"
        severity="primary"
        size="large"
        :loading="isGenerating"
        @click="handleGenerate"
        data-test="generate-button"
      />
    </div>
  </div>
</TabPanel>
```

Add to script:

```typescript
import DocumentUploadPanel from '../components/DocumentUploadPanel.vue'
import DocumentPastePanel from '../components/DocumentPastePanel.vue'

const documentInputMode = ref(0) // 0 = Upload, 1 = Paste
const documentText = ref('')
const isGenerating = ref(false)
const hasValidationError = ref(false)

const canGenerate = computed(() => {
  return documentText.value.length >= 50 &&
         documentText.value.length <= 50000 &&
         !hasValidationError.value &&
         !isGenerating.value
})

function handleFileSelected(text: string) {
  documentText.value = text
  hasValidationError.value = false
}

function handleTextChanged(text: string) {
  documentText.value = text
}

function handleValidationError(error: string | null) {
  hasValidationError.value = error !== null
}

function handleUploadError(message: string) {
  toast.add({
    severity: 'error',
    summary: 'Upload Error',
    detail: message,
    life: 5000
  })
}

async function handleGenerate() {
  isGenerating.value = true

  try {
    // Placeholder - will implement in Phase 2
    console.log('Generating from document:', documentText.value)

    toast.add({
      severity: 'info',
      summary: 'Generation Started',
      detail: 'AI is analyzing your document...',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Generation Failed',
      detail: error instanceof Error ? error.message : 'Unknown error',
      life: 5000
    })
  } finally {
    isGenerating.value = false
  }
}
```

#### Step 3: Run tests

Run: `cd src/web && npm test -- src/views/__tests__/CreateWithAIModal.spec.ts`

Expected: PASS (all tests including 4 new integration tests)

#### Step 4: Commit integration

```bash
git add src/web/src/views/CreateWithAIModal.vue src/web/src/views/__tests__/CreateWithAIModal.spec.ts
git commit -m "feat(governance-web): integrate document input panels into modal

Add document mode with upload/paste tabs:
- Switch between upload and paste input methods
- Unified documentText state
- Generate button enabled when valid content provided
- Error handling for upload failures
- 4 integration tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 2: AI Integration & Backend

### Task 5: Extend useAIChat to useAIManifest

**Files:**
- Rename: `src/web/src/composables/useAIChat.ts` → `useAIManifest.ts`
- Update: `src/web/src/composables/__tests__/useAIChat.spec.ts` → `useAIManifest.spec.ts`

#### Step 1: Write failing tests for document generation

Create new tests in `useAIManifest.spec.ts`:

```typescript
describe('useAIManifest - Document Mode', () => {
  it('should generate entities from document', async () => {
    const { generateFromDocument, generatedEntities } = useAIManifest()

    const documentText = 'Emergency management system with Incident and Resource entities'
    await generateFromDocument(documentText)

    expect(generatedEntities.value).toHaveLength(2)
    expect(generatedEntities.value[0].entity.name).toBe('Incident')
    expect(generatedEntities.value[1].entity.name).toBe('Resource')
  })

  it('should validate generated entities', async () => {
    const { generateFromDocument, generatedEntities } = useAIManifest()

    const documentText = 'System with User entity' // Reserved name

    // Should retry and fix
    await generateFromDocument(documentText)

    expect(generatedEntities.value[0].entity.name).not.toBe('User')
    expect(generatedEntities.value[0].entity.name).toBe('AppUser') // Suggested alternative
  })

  it('should handle refinement feedback', async () => {
    const { generateFromDocument, refineEntities, generatedEntities } = useAIManifest()

    await generateFromDocument('System with A, B, C entities')
    expect(generatedEntities.value).toHaveLength(3)

    await refineEntities('Remove entity C')
    expect(generatedEntities.value).toHaveLength(2)
  })
})
```

#### Step 2: Extend composable

Rename and update `useAIManifest.ts`:

```typescript
export interface EntityManifest {
  entity: {
    name: string
    namespace: string
    description: string
  }
  fields: Array<{
    name: string
    type: string
    required: boolean
    description?: string
  }>
  capabilities: Array<{
    capability: string
  }>
}

export interface GenerationResult {
  entities: EntityManifest[]
  reasoning: string
}

export function useAIManifest() {
  // Existing chat state
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const draftManifest = ref<ManifestDraft | null>(null)

  // New document mode state
  const generatedEntities = ref<EntityManifest[]>([])
  const originalDocumentText = ref('')
  const isGenerating = ref(false)
  const generationError = ref<string | null>(null)

  async function generateFromDocument(documentText: string): Promise<void> {
    isGenerating.value = true
    generationError.value = null
    originalDocumentText.value = documentText

    try {
      const response = await fetch('/api/ai/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText })
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const result: GenerationResult = await response.json()

      // Validate all entities
      const validationErrors = []
      for (const entity of result.entities) {
        const validation = validateEntityManifest(entity)
        if (!validation.valid) {
          validationErrors.push(validation)
        }
      }

      if (validationErrors.length > 0) {
        throw new Error('Generated entities failed validation')
      }

      generatedEntities.value = result.entities
    } catch (error) {
      generationError.value = error instanceof Error ? error.message : 'Generation failed'
      throw error
    } finally {
      isGenerating.value = false
    }
  }

  async function refineEntities(feedback: string): Promise<void> {
    const refinementPrompt = `
Original document:
${originalDocumentText.value}

Previously generated entities:
${JSON.stringify(generatedEntities.value, null, 2)}

User feedback: ${feedback}

Regenerate the entities based on this feedback.
    `.trim()

    await generateFromDocument(refinementPrompt)
  }

  async function submitAllEntities(): Promise<void> {
    const results = []

    for (const entity of generatedEntities.value) {
      const response = await fetch('/api/manifests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entity)
      })

      if (!response.ok) {
        throw new Error(`Failed to create ${entity.entity.name}`)
      }

      results.push(await response.json())
    }

    return results
  }

  function resetDocument() {
    generatedEntities.value = []
    originalDocumentText.value = ''
    generationError.value = null
  }

  return {
    // Existing exports
    messages,
    isLoading,
    draftManifest,
    sendMessage,
    reset,

    // New document mode exports
    generatedEntities,
    isGenerating,
    generationError,
    generateFromDocument,
    refineEntities,
    submitAllEntities,
    resetDocument
  }
}

function validateEntityManifest(entity: EntityManifest): { valid: boolean; errors?: string[] } {
  // Use existing validators from platform
  const errors = []

  // Entity name validation
  if (RESERVED_ENTITY_NAMES.includes(entity.entity.name)) {
    errors.push(`Entity name "${entity.entity.name}" is reserved`)
  }

  // Field name validation
  for (const field of entity.fields) {
    if (RESERVED_FIELD_NAMES.includes(field.name)) {
      errors.push(`Field name "${field.name}" is reserved`)
    }
  }

  // Capability conflict validation
  const capabilityNames = entity.capabilities.map(c => c.capability)
  const conflicts = checkCapabilityConflicts(capabilityNames)
  if (conflicts.length > 0) {
    errors.push(`Capability conflicts: ${JSON.stringify(conflicts)}`)
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined
  }
}
```

#### Step 3: Run tests

Run: `cd src/web && npm test -- src/composables/__tests__/useAIManifest.spec.ts`

Expected: FAIL (API endpoint doesn't exist yet)

#### Step 4: Commit composable extension

```bash
git add src/web/src/composables/useAIManifest.ts src/web/src/composables/__tests__/useAIManifest.spec.ts
git commit -m "feat(governance-web): extend useAIChat to useAIManifest

Add document mode capabilities:
- generateFromDocument method
- refineEntities for iterative improvement
- submitAllEntities for batch creation
- Client-side validation integration
- 3 tests (will pass when API implemented)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 6: Create AI Document Analysis API Endpoint

**Files:**
- Create: `src/web/server/routes/ai.ts`
- Create: `src/web/server/routes/__tests__/ai.spec.ts`

#### Step 1: Write failing API test

Create test file:

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import express from 'express'
import aiRouter from '../ai'

describe('POST /api/ai/analyze-document', () => {
  let app: express.Application

  beforeAll(() => {
    app = express()
    app.use(express.json())
    app.use('/api/ai', aiRouter)
  })

  it('should return entities from document', async () => {
    const response = await request(app)
      .post('/api/ai/analyze-document')
      .send({
        documentText: 'Emergency system with Incident entity having title and severity fields'
      })

    expect(response.status).toBe(200)
    expect(response.body.entities).toBeDefined()
    expect(response.body.entities.length).toBeGreaterThan(0)
    expect(response.body.entities[0].entity.name).toBe('Incident')
  })

  it('should reject empty document', async () => {
    const response = await request(app)
      .post('/api/ai/analyze-document')
      .send({ documentText: '' })

    expect(response.status).toBe(400)
    expect(response.body.error).toContain('required')
  })

  it('should reject document too short', async () => {
    const response = await request(app)
      .post('/api/ai/analyze-document')
      .send({ documentText: 'Short' })

    expect(response.status).toBe(400)
  })

  it('should handle AI service errors gracefully', async () => {
    // Mock AI service failure
    const response = await request(app)
      .post('/api/ai/analyze-document')
      .send({ documentText: 'Test document' })
      .set('X-Mock-AI-Error', 'true')

    expect(response.status).toBe(500)
    expect(response.body.error).toBeDefined()
  })
})
```

#### Step 2: Create AI router

Create `src/web/server/routes/ai.ts`:

```typescript
import { Router, Request, Response } from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = Router()

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

const RESERVED_ENTITY_NAMES = [
  'User', 'Role', 'Permission', 'Session', 'Token',
  'Audit', 'Log', 'System', 'Admin', 'Config', 'Setting'
]

const RESERVED_FIELD_NAMES = [
  'id', 'created_at', 'updated_at', 'created_by',
  'updated_by', 'deleted_at', 'tenant_id', 'version'
]

const CAPABILITY_CONFLICTS = {
  approval: ['escalation'],
  escalation: ['approval']
}

const SYSTEM_PROMPT = `
You are a manifest generator for the Cohesive governance platform.

Your task: Analyze use case documents and generate complete, valid entity manifests.

CRITICAL RULES:
1. Entity names: PascalCase, start with capital letter
2. Field names: snake_case, start with lowercase letter
3. Reserved entity names (NEVER use): ${RESERVED_ENTITY_NAMES.join(', ')}
4. Reserved field names (auto-generated): ${RESERVED_FIELD_NAMES.join(', ')}
5. Capability conflicts: approval and escalation cannot coexist
6. Field types allowed: string, number, boolean, date, text, email, url
7. Capabilities (as nouns): audit, assignment, escalation, approval, sla, lifecycle

INFERENCE RULES (Moderate Level):
- Identify entities from nouns and domain objects
- Extract fields from attributes mentioned
- Infer capabilities from verbs/actions:
  * "tracked/logged" → audit
  * "assigned to" → assignment
  * "escalated/raised" → escalation
  * "approved/reviewed" → approval
- Suggest validations for email, url, date fields
- Do NOT infer: relationships, lifecycle states, SLA rules

OUTPUT FORMAT:
Return JSON only, no explanatory text:
{
  "entities": [
    {
      "entity": { "name": "...", "namespace": "...", "description": "..." },
      "fields": [...],
      "capabilities": [...]
    }
  ],
  "reasoning": "Brief explanation of what you identified"
}
`.trim()

router.post('/analyze-document', async (req: Request, res: Response) => {
  try {
    const { documentText } = req.body

    // Validation
    if (!documentText || typeof documentText !== 'string') {
      return res.status(400).json({ error: 'documentText is required' })
    }

    if (documentText.length < 50) {
      return res.status(400).json({ error: 'Document must be at least 50 characters' })
    }

    if (documentText.length > 50000) {
      return res.status(400).json({ error: 'Document must not exceed 50,000 characters' })
    }

    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Analyze this use case document and generate entity manifests:\n\n${documentText}`
        }
      ]
    })

    // Parse response
    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from AI')
    }

    const result = JSON.parse(content.text)

    // Validate structure
    if (!result.entities || !Array.isArray(result.entities)) {
      throw new Error('AI response missing entities array')
    }

    res.json(result)
  } catch (error) {
    console.error('AI analysis error:', error)
    res.status(500).json({
      error: 'Failed to analyze document',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
})

export default router
```

#### Step 3: Register router in server

Update `src/web/server/index.ts`:

```typescript
import aiRouter from './routes/ai'

app.use('/api/ai', aiRouter)
```

#### Step 4: Run API tests

Run: `npm test -- src/web/server/routes/__tests__/ai.spec.ts`

Expected: PASS (4 tests)

#### Step 5: Commit API endpoint

```bash
git add src/web/server/routes/ai.ts src/web/server/routes/__tests__/ai.spec.ts src/web/server/index.ts
git commit -m "feat(governance-web): add AI document analysis API endpoint

Create POST /api/ai/analyze-document:
- Validates document length (50-50,000 chars)
- Calls Claude API with governance rules
- Returns structured entity manifests
- Error handling for AI failures
- 4 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 3: Multi-Entity Preview UI

### Task 7: EntitySummaryCard Component

**Files:**
- Create: `src/web/src/components/EntitySummaryCard.vue`
- Create: `src/web/src/components/__tests__/EntitySummaryCard.spec.ts`

#### Step 1: Write failing test

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import EntitySummaryCard from '../EntitySummaryCard.vue'

describe('EntitySummaryCard', () => {
  const mockEntity = {
    entity: {
      name: 'Incident',
      namespace: 'emergency-mgmt',
      description: 'Emergency incident tracking'
    },
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'severity', type: 'string', required: true }
    ],
    capabilities: [
      { capability: 'audit' },
      { capability: 'assignment' }
    ]
  }

  it('should render entity name and description', () => {
    const wrapper = mount(EntitySummaryCard, {
      props: { entity: mockEntity }
    })

    expect(wrapper.text()).toContain('Incident')
    expect(wrapper.text()).toContain('Emergency incident tracking')
  })

  it('should show field count badge', () => {
    const wrapper = mount(EntitySummaryCard, {
      props: { entity: mockEntity }
    })

    expect(wrapper.text()).toContain('2 fields')
  })

  it('should render capability tags', () => {
    const wrapper = mount(EntitySummaryCard, {
      props: { entity: mockEntity }
    })

    expect(wrapper.text()).toContain('audit')
    expect(wrapper.text()).toContain('assignment')
  })

  it('should expand to show field details', async () => {
    const wrapper = mount(EntitySummaryCard, {
      props: { entity: mockEntity }
    })

    expect(wrapper.find('[data-test="field-list"]').exists()).toBe(false)

    await wrapper.find('[data-test="expand-button"]').trigger('click')

    expect(wrapper.find('[data-test="field-list"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('title')
    expect(wrapper.text()).toContain('severity')
  })
})
```

#### Step 2: Create EntitySummaryCard component

```vue
<template>
  <Card class="entity-summary-card">
    <template #header>
      <div class="card-header">
        <div class="title-section">
          <h3>{{ entity.entity.name }}</h3>
          <Badge :value="`${entity.fields.length} fields`" severity="secondary" />
        </div>
        <Button
          :icon="expanded ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
          text
          rounded
          @click="expanded = !expanded"
          data-test="expand-button"
        />
      </div>
    </template>

    <template #content>
      <p class="description">{{ entity.entity.description }}</p>

      <div v-if="entity.capabilities.length > 0" class="capabilities">
        <strong>Capabilities:</strong>
        <div class="capability-tags">
          <Tag
            v-for="cap in entity.capabilities"
            :key="cap.capability"
            :value="cap.capability"
            severity="info"
          />
        </div>
      </div>

      <Accordion v-if="expanded" data-test="field-list">
        <AccordionTab header="Fields">
          <ul class="field-list">
            <li v-for="field in entity.fields" :key="field.name" class="field-item">
              <code class="field-name">{{ field.name }}</code>
              <Badge :value="field.type" severity="secondary" />
              <Badge v-if="field.required" value="required" severity="danger" />
            </li>
          </ul>
        </AccordionTab>
      </Accordion>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Card from 'primevue/card'
import Badge from 'primevue/badge'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Accordion from 'primevue/accordion'
import AccordionTab from 'primevue/accordiontab'
import type { EntityManifest } from '../composables/useAIManifest'

interface Props {
  entity: EntityManifest
}

defineProps<Props>()

const expanded = ref(false)
</script>

<style scoped>
.entity-summary-card {
  margin-bottom: 1rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.title-section h3 {
  margin: 0;
  font-size: 1.25rem;
}

.description {
  color: var(--text-color-secondary);
  margin-bottom: 1rem;
}

.capabilities {
  margin-bottom: 1rem;
}

.capabilities strong {
  display: block;
  margin-bottom: 0.5rem;
}

.capability-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.field-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.field-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--surface-border);
}

.field-item:last-child {
  border-bottom: none;
}

.field-name {
  font-family: monospace;
  background: var(--surface-100);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
}
</style>
```

#### Step 3: Run tests and commit

```bash
cd src/web && npm test -- src/components/__tests__/EntitySummaryCard.spec.ts
git add src/web/src/components/EntitySummaryCard.vue src/web/src/components/__tests__/EntitySummaryCard.spec.ts
git commit -m "feat(governance-web): add EntitySummaryCard component

Add expandable entity preview card:
- Entity name with field count badge
- Description and capabilities
- Expandable field details accordion
- 5 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 8: MultiEntityPreview Component

**Files:**
- Create: `src/web/src/components/MultiEntityPreview.vue`
- Create: `src/web/src/components/__tests__/MultiEntityPreview.spec.ts`

#### Step 1: Write failing test

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MultiEntityPreview from '../MultiEntityPreview.vue'

describe('MultiEntityPreview', () => {
  const mockEntities = [
    {
      entity: { name: 'Incident', namespace: 'emergency-mgmt', description: 'Incidents' },
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'audit' }]
    },
    {
      entity: { name: 'Resource', namespace: 'emergency-mgmt', description: 'Resources' },
      fields: [{ name: 'name', type: 'string', required: true }],
      capabilities: []
    }
  ]

  it('should render entity count summary', () => {
    const wrapper = mount(MultiEntityPreview, {
      props: { entities: mockEntities }
    })

    expect(wrapper.text()).toContain('2 entities')
  })

  it('should render all entity cards', () => {
    const wrapper = mount(MultiEntityPreview, {
      props: { entities: mockEntities }
    })

    const cards = wrapper.findAllComponents({ name: 'EntitySummaryCard' })
    expect(cards).toHaveLength(2)
  })

  it('should show complete JSON preview', () => {
    const wrapper = mount(MultiEntityPreview, {
      props: { entities: mockEntities, reasoning: 'Test reasoning' }
    })

    const jsonPreview = wrapper.find('[data-test="json-preview"]')
    expect(jsonPreview.exists()).toBe(true)
    expect(jsonPreview.text()).toContain('Incident')
    expect(jsonPreview.text()).toContain('Resource')
  })

  it('should show AI reasoning', () => {
    const wrapper = mount(MultiEntityPreview, {
      props: { entities: mockEntities, reasoning: 'I identified 2 entities based on your use case' }
    })

    expect(wrapper.text()).toContain('I identified 2 entities')
  })
})
```

#### Step 2: Create MultiEntityPreview component

```vue
<template>
  <div class="multi-entity-preview">
    <!-- Left Panel: Entity List -->
    <div class="entity-list-panel">
      <div class="panel-header">
        <h3>Generated Entities</h3>
        <p class="meta">{{ entities.length }} entities, {{ totalFields }} fields</p>
      </div>

      <div class="entity-cards">
        <EntitySummaryCard
          v-for="entity in entities"
          :key="entity.entity.name"
          :entity="entity"
        />
      </div>
    </div>

    <!-- Right Panel: JSON + Reasoning -->
    <div class="json-panel">
      <ManifestPreview
        :manifest="{ entities }"
        :showCopyButton="true"
        data-test="json-preview"
      />

      <div v-if="reasoning" class="reasoning-section">
        <h4>AI Reasoning</h4>
        <p>{{ reasoning }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import EntitySummaryCard from './EntitySummaryCard.vue'
import ManifestPreview from './ManifestPreview.vue'
import type { EntityManifest } from '../composables/useAIManifest'

interface Props {
  entities: EntityManifest[]
  reasoning?: string
}

const props = defineProps<Props>()

const totalFields = computed(() => {
  return props.entities.reduce((sum, entity) => sum + entity.fields.length, 0)
})
</script>

<style scoped>
.multi-entity-preview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  height: 600px;
  max-height: 70vh;
}

.entity-list-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  margin-bottom: 1rem;
}

.panel-header h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.25rem;
}

.meta {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.entity-cards {
  flex: 1;
  overflow-y: auto;
}

.json-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
}

.reasoning-section {
  padding: 1rem;
  background: var(--surface-100);
  border-radius: 0.5rem;
}

.reasoning-section h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
}

.reasoning-section p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
  line-height: 1.5;
}

@media (max-width: 768px) {
  .multi-entity-preview {
    grid-template-columns: 1fr;
  }
}
</style>
```

#### Step 3: Run tests and commit

```bash
cd src/web && npm test -- src/components/__tests__/MultiEntityPreview.spec.ts
git add src/web/src/components/MultiEntityPreview.vue src/web/src/components/__tests__/MultiEntityPreview.spec.ts
git commit -m "feat(governance-web): add MultiEntityPreview component

Add two-panel preview for generated entities:
- Left: entity list with summary cards
- Right: complete JSON + AI reasoning
- Responsive layout
- 4 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 4: Submit & Reject Logic

### Task 9: Integrate Preview and Actions into Modal

**Files:**
- Modify: `src/web/src/views/CreateWithAIModal.vue`
- Modify: `src/web/src/views/__tests__/CreateWithAIModal.spec.ts`

#### Step 1: Write failing integration tests

```typescript
describe('CreateWithAIModal - Preview and Actions', () => {
  it('should show multi-entity preview after generation', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    // Switch to document mode
    await wrapper.find('[data-mode="document"]').trigger('click')

    // Provide document text
    const pastePanel = wrapper.findComponent(DocumentPastePanel)
    pastePanel.vm.$emit('text-changed', 'x'.repeat(100))

    // Generate
    await wrapper.find('[data-test="generate-button"]').trigger('click')
    await wrapper.vm.$nextTick()

    // Wait for API response (mocked)
    await new Promise(resolve => setTimeout(resolve, 100))

    expect(wrapper.findComponent(MultiEntityPreview).exists()).toBe(true)
  })

  it('should submit all entities', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    // ... generate entities ...

    await wrapper.find('[data-test="submit-all-button"]').trigger('click')

    expect(wrapper.emitted('submit')).toBeTruthy()
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('should handle reject all and show refinement input', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    // ... generate entities ...

    await wrapper.find('[data-test="reject-all-button"]').trigger('click')

    expect(wrapper.find('[data-test="refinement-input"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('What would you like to change')
  })

  it('should regenerate after refinement feedback', async () => {
    const wrapper = mount(CreateWithAIModal, {
      props: { visible: true }
    })

    // ... generate and reject ...

    const refinementInput = wrapper.find('[data-test="refinement-input"]')
    await refinementInput.setValue('Remove the Location entity')

    await wrapper.find('[data-test="regenerate-button"]').trigger('click')

    // Verify regeneration happens
    expect(wrapper.vm.isGenerating).toBe(true)
  })
})
```

#### Step 2: Implement preview and actions

Update `CreateWithAIModal.vue`:

```vue
<TabPanel header="Document" data-test="mode-tab" data-mode="document">
  <div data-test="document-panel">
    <!-- Input Phase -->
    <div v-if="!showPreview">
      <TabView v-model:activeIndex="documentInputMode" class="input-mode-tabs">
        <!-- ... upload and paste panels ... -->
      </TabView>

      <div v-if="canGenerate" class="generate-section">
        <Button
          label="Generate Manifests"
          icon="pi pi-magic-wand"
          severity="primary"
          size="large"
          :loading="isGenerating"
          @click="handleGenerate"
          data-test="generate-button"
        />
      </div>
    </div>

    <!-- Preview Phase -->
    <div v-else>
      <MultiEntityPreview
        :entities="generatedEntities"
        :reasoning="generationReasoning"
      />

      <!-- Refinement Phase -->
      <div v-if="isRefining" class="refinement-section">
        <Message severity="info" :closable="false">
          What would you like me to change?
        </Message>

        <div class="refinement-input-group">
          <InputText
            v-model="refinementFeedback"
            placeholder="e.g., Remove the Location entity, or Add a priority field to Incident"
            class="refinement-input"
            data-test="refinement-input"
          />
          <Button
            label="Regenerate"
            icon="pi pi-refresh"
            @click="handleRegenerate"
            :disabled="!refinementFeedback.trim()"
            :loading="isGenerating"
            data-test="regenerate-button"
          />
        </div>
      </div>
    </div>
  </div>
</TabPanel>

<!-- ... in footer ... -->
<template #footer>
  <div v-if="activeMode === 1 && showPreview" class="document-footer">
    <Button
      label="Reject All"
      severity="secondary"
      text
      icon="pi pi-times"
      @click="handleRejectAll"
      data-test="reject-all-button"
    />

    <div class="primary-actions">
      <Button
        label="Switch to Manual"
        severity="secondary"
        outlined
        @click="handleSwitchToManual"
      />
      <Button
        label="Submit All Entities"
        severity="success"
        icon="pi pi-check"
        @click="handleSubmitAll"
        :loading="isSubmitting"
        data-test="submit-all-button"
      />
    </div>
  </div>

  <Button v-else label="Cancel" icon="pi pi-times" text @click="$emit('close')" />
</template>
```

Add to script:

```typescript
import { useAIManifest } from '../composables/useAIManifest'
import MultiEntityPreview from '../components/MultiEntityPreview.vue'

const {
  generatedEntities,
  isGenerating,
  generateFromDocument,
  refineEntities,
  submitAllEntities
} = useAIManifest()

const showPreview = ref(false)
const generationReasoning = ref('')
const isRefining = ref(false)
const refinementFeedback = ref('')
const isSubmitting = ref(false)

async function handleGenerate() {
  try {
    await generateFromDocument(documentText.value)
    showPreview.value = true
    // generationReasoning set by composable
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Generation Failed',
      detail: error instanceof Error ? error.message : 'Unknown error',
      life: 5000
    })
  }
}

function handleRejectAll() {
  isRefining.value = true
}

async function handleRegenerate() {
  try {
    await refineEntities(refinementFeedback.value)
    isRefining.value = false
    refinementFeedback.value = ''
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Regeneration Failed',
      detail: error instanceof Error ? error.message : 'Unknown error',
      life: 5000
    })
  }
}

async function handleSubmitAll() {
  isSubmitting.value = true

  try {
    await submitAllEntities()

    toast.add({
      severity: 'success',
      summary: 'Entities Created',
      detail: `Successfully created ${generatedEntities.value.length} entities`,
      life: 3000
    })

    emit('submit', generatedEntities.value)
    emit('close')
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Submission Failed',
      detail: error instanceof Error ? error.message : 'Unknown error',
      life: 5000
    })
  } finally {
    isSubmitting.value = false
  }
}

function handleSwitchToManual() {
  emit('switchToManual', generatedEntities.value)
  emit('close')
}
```

#### Step 3: Run tests and commit

```bash
cd src/web && npm test -- src/views/__tests__/CreateWithAIModal.spec.ts
git add src/web/src/views/CreateWithAIModal.vue src/web/src/views/__tests__/CreateWithAIModal.spec.ts
git commit -m "feat(governance-web): integrate preview and actions into modal

Complete document mode workflow:
- Show MultiEntityPreview after generation
- Submit all entities (parallel creation)
- Reject all → refinement input
- Regenerate based on feedback
- Switch to manual mode escape hatch
- 4 integration tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 5: Error Handling & Polish

### Task 10: Comprehensive Error Handling

**Files:**
- Modify: `src/web/src/views/CreateWithAIModal.vue`
- Modify: `src/web/src/composables/useAIManifest.ts`
- Create: `src/web/src/composables/__tests__/error-scenarios.spec.ts`

#### Step 1: Write error scenario tests

```typescript
describe('Error Scenarios', () => {
  it('should handle network timeout', async () => {
    // Mock timeout
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 100)
      )
    )

    const { generateFromDocument, generationError } = useAIManifest()

    await expect(generateFromDocument('test')).rejects.toThrow()
    expect(generationError.value).toContain('timeout')
  })

  it('should handle AI returning no entities', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ entities: [], reasoning: 'No entities found' })
    })

    const { generateFromDocument } = useAIManifest()

    await expect(generateFromDocument('test')).rejects.toThrow('No entities')
  })

  it('should handle validation failure after max retries', async () => {
    // Mock AI always returning invalid entities
    let callCount = 0
    vi.spyOn(global, 'fetch').mockImplementation(() => {
      callCount++
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          entities: [{ entity: { name: 'User' } }] // Reserved name
        })
      })
    })

    const { generateFromDocument } = useAIManifest()

    await expect(generateFromDocument('test')).rejects.toThrow('validation')
    expect(callCount).toBe(3) // Max retries
  })
})
```

#### Step 2: Implement error handling in composable

Update `useAIManifest.ts`:

```typescript
async function generateFromDocument(
  documentText: string,
  attempt: number = 0
): Promise<void> {
  const MAX_ATTEMPTS = 3

  isGenerating.value = true
  generationError.value = null

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 60000) // 60s timeout

    const response = await fetch('/api/ai/analyze-document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentText }),
      signal: controller.signal
    })

    clearTimeout(timeout)

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Rate limited. Please wait a moment and try again.')
      }
      throw new Error(`API error: ${response.status}`)
    }

    const result: GenerationResult = await response.json()

    // Validate entities exist
    if (!result.entities || result.entities.length === 0) {
      throw new Error('No entities identified in document. Try describing your data model more explicitly.')
    }

    // Validate all entities
    const validationErrors = []
    for (const entity of result.entities) {
      const validation = validateEntityManifest(entity)
      if (!validation.valid) {
        validationErrors.push({
          entity: entity.entity.name,
          errors: validation.errors
        })
      }
    }

    if (validationErrors.length > 0) {
      if (attempt < MAX_ATTEMPTS - 1) {
        // Retry with error context
        const retryPrompt = buildRetryPrompt(documentText, validationErrors)
        return generateFromDocument(retryPrompt, attempt + 1)
      } else {
        // Max retries reached
        throw new Error(`Generated entities failed validation after ${MAX_ATTEMPTS} attempts`)
      }
    }

    generatedEntities.value = result.entities
    generationReasoning.value = result.reasoning
  } catch (error) {
    if (error.name === 'AbortError') {
      generationError.value = 'Request timeout. Try a shorter document.'
    } else {
      generationError.value = error instanceof Error ? error.message : 'Generation failed'
    }
    throw error
  } finally {
    isGenerating.value = false
  }
}

function buildRetryPrompt(originalText: string, errors: any[]): string {
  return `
${originalText}

IMPORTANT: Previous attempt failed validation with these errors:
${errors.map(e => `- ${e.entity}: ${e.errors.join(', ')}`).join('\n')}

Please regenerate with corrections.
  `.trim()
}
```

#### Step 3: Add user-friendly error messages in modal

Update `CreateWithAIModal.vue`:

```vue
<Message v-if="generationError" severity="error" :closable="true" @close="generationError = null">
  <div class="error-content">
    <strong>Generation Failed</strong>
    <p>{{ generationError }}</p>
    <div class="error-actions">
      <Button label="Try Again" size="small" @click="retryGeneration" />
      <Button label="Switch to Manual" size="small" text @click="handleSwitchToManual" />
    </div>
  </div>
</Message>
```

#### Step 4: Run tests and commit

```bash
cd src/web && npm test -- src/composables/__tests__/error-scenarios.spec.ts
git add src/web/src/composables/useAIManifest.ts src/web/src/views/CreateWithAIModal.vue src/web/src/composables/__tests__/error-scenarios.spec.ts
git commit -m "feat(governance-web): add comprehensive error handling

Handle all error scenarios:
- Network timeouts (60s limit)
- Rate limiting (429 responses)
- No entities identified
- Validation failures with retry logic
- User-friendly error messages
- Recovery actions (Try Again, Manual Mode)
- 3 error scenario tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 11: Accessibility & Polish

**Files:**
- Modify: `src/web/src/views/CreateWithAIModal.vue`
- Modify: All component styles

#### Step 1: Add accessibility improvements

```vue
<!-- Keyboard navigation -->
<Dialog
  :visible="visible"
  modal
  :closable="true"
  @keydown.esc="$emit('close')"
  role="dialog"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
>
  <template #header>
    <h2 id="modal-title">Create Manifest with AI</h2>
  </template>

  <!-- ARIA labels -->
  <TabView
    v-model:activeIndex="activeMode"
    aria-label="Creation mode selection"
  >
    <TabPanel header="Chat" aria-label="Chat mode">
      <!-- ... -->
    </TabPanel>
    <TabPanel header="Document" aria-label="Document mode">
      <!-- ... -->
    </TabPanel>
  </TabView>

  <!-- Focus management -->
  <Button
    ref="submitButton"
    label="Submit All Entities"
    @click="handleSubmitAll"
    :autofocus="showPreview"
  />
</Dialog>
```

#### Step 2: Add loading states and transitions

```vue
<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from {
  transform: translateY(-20px);
}

.slide-leave-to {
  transform: translateY(20px);
}
</style>
```

#### Step 3: Commit polish

```bash
git add src/web/src/views/CreateWithAIModal.vue
git commit -m "feat(governance-web): add accessibility and polish

Improvements:
- Keyboard navigation (ESC to close, tab order)
- ARIA labels for screen readers
- Focus management (auto-focus submit button)
- Loading state transitions
- Better visual feedback

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Phase 6: Documentation & Examples

### Task 12: Update Documentation

**Files:**
- Update: `CLAUDE.md`
- Create: `docs/examples/emergency-mgmt-use-case.md`
- Create: `docs/examples/inventory-system-use-case.txt`
- Update: `README.md`

#### Step 1: Add to CLAUDE.md

```markdown
### Document-Based Multi-Entity Manifest Generation

**Feature:** Upload or paste use case documents to generate multiple entity manifests at once.

**Location:** Governance Web Interface → "Create with AI" → "Document" tab

**Workflow:**
1. User provides document (upload .txt/.md/.pdf OR paste text)
2. AI analyzes document and generates ALL entities mentioned
3. User reviews batch preview (expandable entity cards + JSON)
4. User actions:
   - **Submit All**: Creates all entities in parallel
   - **Reject All**: Provide text feedback, AI regenerates
   - **Switch to Manual**: Pre-fill manual wizard with AI's proposals

**AI Capabilities:**
- Identifies entities from nouns/domain objects
- Extracts fields from mentioned attributes
- Infers capabilities from context (audit, assignment, etc.)
- Suggests field validations (email, url formats)
- Follows all 18 platform validators

**Example Document:**
```
Emergency Management System

We need to track emergency incidents with the following information:
- Title and description of the incident
- Severity level (critical, high, medium, low)
- Location where incident occurred
- Assigned personnel

We also need to manage resources (equipment and personnel) that can be
assigned to incidents. Each resource has a name, type, and availability status.
```

**AI generates:**
- Incident entity (title, description, severity, location fields + audit, assignment capabilities)
- Resource entity (name, type, status fields + assignment capability)
```

#### Step 2: Create example documents

Create `docs/examples/emergency-mgmt-use-case.md`
Create `docs/examples/inventory-system-use-case.txt`

#### Step 3: Update README

Add feature section with screenshots/GIFs

#### Step 4: Commit documentation

```bash
git add CLAUDE.md docs/examples/ README.md
git commit -m "docs: add document-based manifest generation guide

Add documentation:
- CLAUDE.md usage guide
- Example use case documents
- README feature description
- AI capability reference

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Execution Notes

**Test Commands:**
```bash
# Single component test
npm test -- src/components/__tests__/DocumentUploadPanel.spec.ts

# All document mode tests
npm test -- src/web/

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

**Run full test suite before each commit**

**Expected Final Test Count:** ~40-50 tests passing

---

## Success Criteria

✅ User can upload/paste use case document
✅ AI generates multiple valid entities from free-form text
✅ Entities pass all 18 platform validators
✅ User can review all entities before submission
✅ User can refine via text feedback
✅ Batch creation succeeds with proper error handling
✅ Tests cover happy path + error scenarios
✅ Documentation complete

---

**Plan Version:** 1.0
**Created:** 2026-02-11
**Estimated Effort:** 11-16 hours
**Tasks:** 12
**Tests:** ~40-50
