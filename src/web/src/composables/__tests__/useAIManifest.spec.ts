import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAIManifest } from '../useAIManifest'

describe('useAIManifest', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with empty messages', () => {
    const { messages, isLoading } = useAIManifest()

    expect(messages.value).toHaveLength(0)
    expect(isLoading.value).toBe(false)
  })

  it('should add user message to conversation', () => {
    const { messages, sendMessage } = useAIManifest()

    sendMessage('Create an Incident entity for emergency management')

    expect(messages.value).toHaveLength(1)
    expect(messages.value[0]).toMatchObject({
      role: 'user',
      content: 'Create an Incident entity for emergency management'
    })
  })

  it('should detect AIR (AI Intermediate Representation) in response', async () => {
    const { messages, draftManifest, sendMessage } = useAIManifest()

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
    const { detectConfirmation } = useAIManifest()

    expect(detectConfirmation('yes')).toBe(true)
    expect(detectConfirmation('looks good')).toBe(true)
    expect(detectConfirmation('confirm')).toBe(true)
    expect(detectConfirmation('proceed')).toBe(true)
    expect(detectConfirmation('no thanks')).toBe(false)
    expect(detectConfirmation('not quite')).toBe(false)
  })

  it('should extract manifest from AIR JSON block', () => {
    const { extractManifestFromAIR } = useAIManifest()

    const content = 'Here is the plan:\n```json\n{"entity": "Incident", "namespace": "test"}\n```\nConfirm?'
    const manifest = extractManifestFromAIR(content)

    expect(manifest).toBeDefined()
    expect(manifest?.entity).toBe('Incident')
    expect(manifest?.namespace).toBe('test')
  })
})

describe('useAIManifest - Document Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  it('should initialize with empty generated entities', () => {
    const { generatedEntities, isGenerating } = useAIManifest()

    expect(generatedEntities.value).toHaveLength(0)
    expect(isGenerating.value).toBe(false)
  })

  it('should generate entities from document', async () => {
    const mockResponse = {
      entities: [
        {
          entity: { name: 'Incident', namespace: 'emergency-mgmt', description: 'Emergency incident tracking' },
          fields: [{ name: 'title', type: 'string', required: true }],
          capabilities: [{ capability: 'audit' }]
        },
        {
          entity: { name: 'Resource', namespace: 'emergency-mgmt', description: 'Resource management' },
          fields: [{ name: 'name', type: 'string', required: true }],
          capabilities: [{ capability: 'audit' }]
        }
      ],
      reasoning: 'Generated two entities based on document analysis'
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse
    })

    const { generateFromDocument, generatedEntities, isGenerating } = useAIManifest()

    const documentText = 'Emergency management system with Incident and Resource entities'
    const promise = generateFromDocument(documentText)

    expect(isGenerating.value).toBe(true)

    await promise

    expect(isGenerating.value).toBe(false)
    expect(generatedEntities.value).toHaveLength(2)
    expect(generatedEntities.value[0].entity.name).toBe('Incident')
    expect(generatedEntities.value[1].entity.name).toBe('Resource')
  })

  it('should handle API errors during generation', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    })

    const { generateFromDocument, generationError } = useAIManifest()

    await generateFromDocument('Test document')

    expect(generationError.value).toContain('API error: 500')
  })

  it('should handle network errors during generation', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network failure'))

    const { generateFromDocument, generationError } = useAIManifest()

    await generateFromDocument('Test document')

    expect(generationError.value).toBe('Network failure')
  })
})
