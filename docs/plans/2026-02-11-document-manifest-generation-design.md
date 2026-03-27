# Document-Based Multi-Entity Manifest Generation - Design

**Created:** 2026-02-11
**Status:** Approved
**Type:** Feature Enhancement - POC
**Target:** Governance Web Interface (`src/web/`)

---

## Overview

Enhance the AI manifest creation feature to support **document-based multi-entity generation**. Users can upload or paste use case/design documents, and the AI will analyze the content to generate complete manifests for **all entities** mentioned in the document.

### Current State

- `CreateWithAIModal` supports conversational creation of **single entities**
- User chats with AI to iteratively build one entity at a time
- AI generates fields and infers capabilities through dialogue

### Desired State

- `CreateWithAIModal` supports **two modes**: Chat (existing) and Document (new)
- **Document mode**: User provides use case document, AI generates **all entities** at once
- User reviews batch preview, can refine via text feedback, then submits all
- Proof of concept with simple submit/reject flow; full editing comes later

---

## Design Decisions

### 1. Input Method
**Decision:** Both file upload AND text paste (user choice)

**Rationale:**
- File upload: Professional, handles large documents, supports .txt/.md/.pdf
- Text paste: Quick, no file handling, good for copy-paste from web
- Both options maximize flexibility

**Implementation:**
- Sub-tabs within Document mode: "Upload" | "Paste"
- File upload with drag-drop zone (PrimeVue FileUpload)
- Text paste with large textarea and character counter

---

### 2. UI Location
**Decision:** Enhance existing "Create with AI" modal with mode toggle

**Rationale:**
- Keeps all AI creation in one place
- Users can switch between Chat and Document modes mid-flow
- Cleaner than separate buttons/modals

**Implementation:**
- Add PrimeVue TabView at top of modal: "Chat" | "Document"
- Conditional rendering based on active tab
- Each mode maintains separate state

---

### 3. Multi-Entity Generation Flow
**Decision:** Full batch with single approval (submit all or reject all)

**Rationale:**
- Simplest POC implementation
- Fast for users who trust AI output
- Reject → refine → regenerate provides iteration path

**Implementation:**
- AI generates all entities at once
- Preview shows complete manifest for all entities
- User actions: "Submit All", "Reject All", "Switch to Manual"
- No individual entity selection (future enhancement)

---

### 4. Refinement Path
**Decision:** Text-based feedback refinement (POC), full control later

**Rationale:**
- POC proves concept with minimal complexity
- Text feedback keeps it conversational
- Full inline editing is future enhancement

**Implementation:**
- "Reject All" → AI asks "What would you like to change?"
- User provides text feedback (e.g., "Remove Location entity")
- AI regenerates based on feedback
- Cycle repeats until user approves or switches to manual

---

### 5. AI Document Analysis Depth
**Decision:** Moderate inference (entities + fields + capabilities + validations)

**Rationale:**
- More helpful than basic field extraction
- Less risky than full relationship/lifecycle inference
- Good balance for POC

**AI will infer:**
- Entity names from nouns/domain objects
- Fields from attributes mentioned
- Capabilities from context:
  - "tracked/logged" → audit
  - "assigned to" → assignment
  - "escalated" → escalation
  - "approved" → approval
- Field validations (email format, URL format, etc.)

**AI will NOT infer (for POC):**
- Entity relationships (foreign keys)
- Lifecycle state machines
- SLA rules or escalation policies

---

### 6. Document Structure Expectations
**Decision:** Flexible free-form text parsing

**Rationale:**
- Most user-friendly (no learning curve)
- Showcases AI capability
- No template constraints

**Implementation:**
- AI handles any format: paragraphs, bullets, user stories, etc.
- No required structure or headers
- Example documents provided in UI for guidance

---

### 7. Validation Timing
**Decision:** Pre-generate validation with automatic retry

**Rationale:**
- Cleaner UX (user only sees valid output)
- Leverages existing 18 validators
- AI learns from validation errors

**Implementation:**
- AI prompt includes all validation rules:
  - Reserved entity/field names
  - Naming conventions (PascalCase, snake_case)
  - Capability conflicts
  - Field types allowed
- Generated manifests validated before display
- If validation fails, auto-retry (max 3 attempts) with error context
- After max retries, show error to user with retry/manual options

---

## Architecture

### Component Structure

```
CreateWithAIModal.vue (modified)
├── TabView: "Chat" | "Document"
├── Chat Mode (existing)
│   ├── Chat messages panel
│   └── Single entity preview panel
└── Document Mode (new)
    ├── Input Phase
    │   ├── DocumentUploadPanel.vue
    │   │   ├── Drag-drop file zone
    │   │   ├── File validation
    │   │   └── Text extraction (pdf-parse)
    │   └── DocumentPastePanel.vue
    │       ├── Textarea
    │       ├── Character counter
    │       └── Content validation
    ├── Preview Phase
    │   ├── MultiEntityPreview.vue
    │   │   ├── Entity list (left panel)
    │   │   └── JSON preview (right panel)
    │   └── EntitySummaryCard.vue
    │       ├── Entity name, description
    │       ├── Field count, capabilities
    │       └── Accordion for field details
    └── Refinement Phase
        ├── Feedback input
        └── Regeneration trigger
```

### State Management

Extend `useAIChat.ts` → `useAIManifest.ts`:

```typescript
export function useAIManifest() {
  // Existing chat state
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const draftManifest = ref<ManifestDraft | null>(null)

  // New document mode state
  const activeMode = ref<'chat' | 'document'>('chat')
  const documentText = ref('')
  const generatedEntities = ref<EntityManifest[]>([])
  const showPreview = ref(false)
  const isRefining = ref(false)

  // Document mode methods
  async function generateFromDocument(text: string): Promise<void>
  async function refineEntities(feedback: string): Promise<void>
  async function submitAllEntities(): Promise<void>
  function resetDocument(): void

  return {
    // ... existing exports
    activeMode,
    documentText,
    generatedEntities,
    showPreview,
    isRefining,
    generateFromDocument,
    refineEntities,
    submitAllEntities,
    resetDocument
  }
}
```

---

## AI Integration

### Backend Endpoint

**New endpoint:** `POST /api/ai/analyze-document`

**Request:**
```json
{
  "documentText": "string",
  "namespace": "string (optional)"
}
```

**Response:**
```json
{
  "entities": [
    {
      "entity": {
        "name": "Incident",
        "namespace": "emergency-mgmt",
        "description": "Emergency incident tracking"
      },
      "fields": [
        { "name": "title", "type": "string", "required": true },
        { "name": "severity", "type": "string", "required": true }
      ],
      "capabilities": [
        { "capability": "audit" },
        { "capability": "assignment" }
      ]
    }
  ],
  "reasoning": "I identified 3 entities: Incident, Resource, Location based on your emergency management use case."
}
```

### System Prompt

```
You are a manifest generator for the Cohesive governance platform.

Your task: Analyze use case documents and generate complete, valid entity manifests.

CRITICAL RULES:
1. Entity names: PascalCase, start with capital letter
2. Field names: snake_case, start with lowercase letter
3. Reserved entity names (NEVER use): User, Role, Permission, Session, Token, Audit, Log, System, Admin, Config, Setting
4. Reserved field names (auto-generated): id, created_at, updated_at, created_by, updated_by, deleted_at, tenant_id, version
5. Capability conflicts:
   - approval and escalation cannot coexist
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
- Do NOT infer: relationships, lifecycle states, SLA rules (for POC)

OUTPUT FORMAT:
Return JSON only, no explanatory text:
{
  "entities": [...],
  "reasoning": "Brief explanation"
}
```

### Validation & Retry Logic

```typescript
async function validateAndGenerate(documentText: string) {
  let attempt = 0
  const maxAttempts = 3

  while (attempt < maxAttempts) {
    const result = await callAI(documentText)

    // Run platform validators on each entity
    const validationErrors = []
    for (const entityManifest of result.entities) {
      const validation = runValidators(entityManifest)
      if (!validation.valid) {
        validationErrors.push({
          entity: entityManifest.entity.name,
          errors: validation.errors
        })
      }
    }

    if (validationErrors.length === 0) {
      return result // Success
    }

    // Retry with error context
    attempt++
    documentText = buildRetryPrompt(documentText, validationErrors)
  }

  // After 3 attempts, show errors to user
  throw new ValidationError('AI could not generate valid manifests', validationErrors)
}
```

---

## User Flows

### Happy Path: Upload Document

1. User clicks "Create with AI" in ManifestsView
2. Modal opens, user selects "Document" tab
3. User clicks "Upload" sub-tab
4. User drags emergency-mgmt-use-case.pdf into drop zone
5. System extracts text, shows "Analyzing 2,341 characters..."
6. User clicks "Generate Manifests"
7. Loading state: "AI is analyzing your document..."
8. Preview appears with 3 entities: Incident, Resource, Location
9. User reviews fields and capabilities in left panel
10. User clicks "Submit All Entities"
11. Success toast: "Successfully created 3 entities"
12. Modal closes, ManifestsView refreshes with new entities

### Refinement Flow: Paste Document

1. User selects "Document" tab → "Paste" sub-tab
2. User pastes use case text from Notion
3. User clicks "Generate Manifests"
4. Preview shows 4 entities
5. User clicks "Reject All"
6. AI asks: "What would you like to change?"
7. User types: "Remove the Notification entity, it's not needed"
8. User clicks "Regenerate"
9. Preview updates with 3 entities (Notification removed)
10. User clicks "Submit All Entities"
11. Success

### Error Recovery: Validation Failure

1. User provides document, clicks "Generate Manifests"
2. AI attempts generation (3 times)
3. All attempts fail validation (e.g., keeps using reserved name "User")
4. Error dialog appears:
   ```
   ⚠️ Could not generate valid manifests

   Issues found:
   • Entity "User" is reserved
   • Field "id" is auto-generated

   [Try Again] [Switch to Manual Mode]
   ```
5. User clicks "Switch to Manual Mode"
6. Modal switches to manual wizard with partial data pre-filled

---

## Error Handling

### File Upload Errors

| Error | Handling |
|-------|----------|
| File too large (>10MB) | Toast error, suggest paste mode |
| Invalid file type | Toast error, show allowed types |
| PDF extraction fails | Toast error, suggest paste mode |
| No text content found | Toast error with guidance |

### Document Content Errors

| Error | Handling |
|-------|----------|
| Too short (<50 chars) | Inline error, disable generate button |
| Too long (>50k chars) | Inline error, suggest shorter document |
| Empty/whitespace only | Inline error with guidance |

### AI Generation Errors

| Error | Handling |
|-------|----------|
| No entities identified | Error message: "I couldn't identify any entities. Try describing your data model more explicitly." |
| Malformed JSON response | Log error, show user-friendly message, offer retry |
| Validation fails (3x) | Show validation errors, offer Try Again or Manual Mode |
| Network timeout (60s) | Toast warning, suggest shorter document |
| Rate limit (429) | Toast warning, ask to wait |

---

## Implementation Phases

### Phase 1: Document Input UI (2-3 hours)
- Add mode toggle to CreateWithAIModal
- Create DocumentUploadPanel component
- Create DocumentPastePanel component
- File validation and text extraction
- Tests for both panels

### Phase 2: AI Integration (3-4 hours)
- Create `/api/ai/analyze-document` endpoint
- System prompt with validation rules
- Multi-entity response parsing
- Validation retry logic
- Integration tests

### Phase 3: Multi-Entity Preview (2-3 hours)
- Create MultiEntityPreview component
- Create EntitySummaryCard component
- Two-panel layout (entity list + JSON)
- AI reasoning display
- Component tests

### Phase 4: Submit & Reject Logic (2-3 hours)
- Implement handleSubmitAll (parallel creation)
- Implement handleRejectAll (refinement mode)
- Feedback input and regeneration
- Loading states and error handling
- Integration tests

### Phase 5: Error Handling & Polish (1-2 hours)
- Comprehensive error handling
- Helpful error messages
- Switch to Manual Mode escape hatch
- Accessibility improvements
- Error scenario tests

### Phase 6: Documentation (1 hour)
- Update CLAUDE.md
- Add example documents
- Design doc with future enhancements
- Update README

**Total Estimate:** 11-16 hours

---

## Success Criteria

✅ User can upload/paste use case document
✅ AI generates multiple valid entities from free-form text
✅ Entities pass all 18 platform validators
✅ User can review all entities before submission
✅ User can refine via text feedback
✅ Batch creation succeeds with proper error handling
✅ Tests cover happy path + error scenarios

---

## Future Enhancements

**Not in POC, but documented for later:**

1. **Inline Entity Editing**
   - User can click any entity to edit fields/capabilities
   - Add/remove entities from batch
   - Real-time validation feedback

2. **Entity Selection**
   - Checkboxes on each entity
   - User selects which entities to create
   - "Select All" / "Deselect All" options

3. **Advanced Inference**
   - Entity relationships (foreign keys)
   - Lifecycle state machines
   - SLA rules and escalation policies

4. **Template Library**
   - Pre-built example documents
   - Domain-specific templates (HR, Emergency, Inventory, etc.)
   - User can save custom templates

5. **Multi-Language Support**
   - Parse documents in multiple languages
   - AI translates and generates English manifests

6. **Batch Import/Export**
   - Export all entities as single JSON file
   - Import previously exported entity batches

---

## Technical Considerations

### Performance

- File upload: 10MB limit for POC
- PDF extraction: Use `pdf-parse` npm package
- AI timeout: 60 seconds max
- Parallel entity creation: Use `Promise.all()`

### Security

- Validate file types on client AND server
- Sanitize uploaded content before AI submission
- Rate limit AI endpoint (10 requests/minute per IP)
- No sensitive data in AI prompts (user context only)

### Accessibility

- Keyboard navigation for all controls
- ARIA labels for file upload zones
- Screen reader support for entity preview
- Focus management in modal

### Browser Compatibility

- Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- Drag-drop with graceful degradation
- PDF extraction may fail in older browsers (fallback to paste mode)

---

## Open Questions

None - all design decisions made during brainstorming session.

---

## References

- Existing feature: `src/web/src/views/CreateWithAIModal.vue`
- Existing composable: `src/web/src/composables/useAIChat.ts`
- Validation rules: `CLAUDE.md` (18 validators)
- MCP integration: `packages/@cohesive/mcp/README.md`
