import { ref, computed, watch } from 'vue'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: Date
}

export interface ManifestDraft {
  entity: string
  namespace: string
  description?: string
  fields?: any[]
  capabilities?: any[]
  [key: string]: any
}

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
  // Chat mode state
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const draftManifest = ref<ManifestDraft | null>(null)
  const error = ref<string | null>(null)

  // Document mode state
  const generatedEntities = ref<EntityManifest[]>([])
  const originalDocumentText = ref('')
  const isGenerating = ref(false)
  const generationError = ref<string | null>(null)

  // Extract JSON from code blocks in markdown
  function extractManifestFromAIR(content: string): ManifestDraft | null {
    // Look for JSON code blocks
    const jsonBlockRegex = /```json\s*([\s\S]*?)\s*```/
    const match = content.match(jsonBlockRegex)

    if (!match) return null

    try {
      const parsed = JSON.parse(match[1])
      return parsed
    } catch (e) {
      console.error('Failed to parse manifest JSON:', e)
      return null
    }
  }

  // Detect user confirmation phrases
  function detectConfirmation(message: string): boolean {
    const confirmPhrases = [
      'yes',
      'yep',
      'yeah',
      'confirm',
      'looks good',
      'looks great',
      'perfect',
      'correct',
      'proceed',
      'go ahead',
      'that works',
      'sounds good'
    ]

    const lowerMessage = message.toLowerCase().trim()

    return confirmPhrases.some(phrase => lowerMessage.includes(phrase))
  }

  // Send user message and get AI response
  async function sendMessage(content: string) {
    // Add user message
    messages.value.push({
      role: 'user',
      content,
      timestamp: new Date()
    })

    isLoading.value = true
    error.value = null

    try {
      // TODO: Integrate with actual AI endpoint when ready
      // For now, this is a placeholder that would call the agent API
      // const response = await fetch('/api/agent/chat', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ message: content, history: messages.value })
      // })

      // Placeholder: In real implementation, this would be the AI response
      // For testing purposes, we'll detect if there's a manifest in the messages
      const lastMessage = messages.value[messages.value.length - 1]
      if (lastMessage) {
        const extracted = extractManifestFromAIR(lastMessage.content)
        if (extracted) {
          draftManifest.value = extracted
        }
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to send message'
    } finally {
      isLoading.value = false
    }
  }

  // Update draft manifest when AI provides AIR
  function updateDraftFromMessages() {
    // Find the most recent message with a JSON block
    for (let i = messages.value.length - 1; i >= 0; i--) {
      const message = messages.value[i]
      const extracted = extractManifestFromAIR(message.content)
      if (extracted) {
        draftManifest.value = extracted
        break
      }
    }
  }

  // Reset conversation
  function reset() {
    messages.value = []
    draftManifest.value = null
    error.value = null
  }

  // Check if we have a complete manifest ready to submit
  const hasCompleteDraft = computed(() => {
    return draftManifest.value !== null &&
           draftManifest.value.entity &&
           draftManifest.value.namespace
  })

  // Document mode: Generate entities from document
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
      generatedEntities.value = result.entities
    } catch (e) {
      generationError.value = e instanceof Error ? e.message : 'Failed to generate entities'
      generatedEntities.value = []
    } finally {
      isGenerating.value = false
    }
  }

  // Watch messages for AIR updates
  watch(messages, () => {
    updateDraftFromMessages()
  }, { deep: true })

  return {
    // Chat mode
    messages,
    isLoading,
    draftManifest,
    error,
    hasCompleteDraft,
    sendMessage,
    detectConfirmation,
    extractManifestFromAIR,
    updateDraftFromMessages,
    reset,
    // Document mode
    generatedEntities,
    originalDocumentText,
    isGenerating,
    generationError,
    generateFromDocument
  }
}
