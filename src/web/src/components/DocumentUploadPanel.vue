<template>
  <div class="document-upload-panel">
    <div class="upload-instructions">
      <i class="pi pi-cloud-upload" style="font-size: 2rem; color: var(--primary-color);"></i>
      <p class="primary-text">Drag and drop your document here</p>
      <p class="secondary-text">or click to browse</p>
      <p class="help-text">Supported: .txt, .md (max 10MB) • PDF coming soon</p>
    </div>

    <FileUpload
      mode="basic"
      :auto="true"
      accept=".txt,.md"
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
      // PDF extraction (will implement with pdf-parse)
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
  // PDF extraction requires server-side processing
  // For POC, we'll show a helpful error message
  throw new Error('PDF extraction not yet supported. Please use .txt or .md files, or copy-paste the text content.')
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
