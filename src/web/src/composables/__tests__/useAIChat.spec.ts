import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAIChat } from '../useAIChat'

describe('useAIChat', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with empty messages', () => {
    const { messages, isLoading } = useAIChat()

    expect(messages.value).toHaveLength(0)
    expect(isLoading.value).toBe(false)
  })

  it('should add user message to conversation', () => {
    const { messages, sendMessage } = useAIChat()

    sendMessage('Create an Incident entity for emergency management')

    expect(messages.value).toHaveLength(1)
    expect(messages.value[0]).toMatchObject({
      role: 'user',
      content: 'Create an Incident entity for emergency management'
    })
  })

  it('should detect AIR (AI Intermediate Representation) in response', async () => {
    const { messages, draftManifest, sendMessage } = useAIChat()

    // Simulate AI response with AIR
    sendMessage('Create an Incident entity')

    // Mock the AI response containing AIR
    const airResponse = {
      role: 'assistant',
      content: 'I understand. Here\'s what I heard:\n\n**What I heard:** Create an Incident entity\n\n**What I plan:**\n```json\n{\n  "entity": "Incident",\n  "namespace": "emergency-mgmt",\n  "fields": []\n}\n```\n\nDoes this look correct?'
    }

    messages.value.push(airResponse)

    // Wait for Vue's reactivity to process
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(draftManifest.value).toBeDefined()
    expect(draftManifest.value?.entity).toBe('Incident')
  })

  it('should detect user confirmation', () => {
    const { detectConfirmation } = useAIChat()

    expect(detectConfirmation('yes')).toBe(true)
    expect(detectConfirmation('looks good')).toBe(true)
    expect(detectConfirmation('confirm')).toBe(true)
    expect(detectConfirmation('proceed')).toBe(true)
    expect(detectConfirmation('no thanks')).toBe(false)
    expect(detectConfirmation('not quite')).toBe(false)
  })

  it('should extract manifest from AIR JSON block', () => {
    const { extractManifestFromAIR } = useAIChat()

    const content = 'Here is the plan:\n```json\n{"entity": "Incident", "namespace": "test"}\n```\nConfirm?'
    const manifest = extractManifestFromAIR(content)

    expect(manifest).toBeDefined()
    expect(manifest?.entity).toBe('Incident')
    expect(manifest?.namespace).toBe('test')
  })
})
