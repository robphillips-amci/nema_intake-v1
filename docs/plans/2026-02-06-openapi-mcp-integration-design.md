# OpenAPI MCP Server Integration for Generated Governance Applications

**Date:** 2026-02-06
**Status:** Implemented ✅
**Implementation Date:** 2026-02-06
**Author:** Brainstorming Session

---

## Overview

This design enables end users of generated governance applications to interact with their applications through conversational AI, powered by Claude and the OpenAPI MCP Server. Users can perform CRUD operations, query data, and execute workflows using natural language instead of (or in addition to) the generated Vue UI.

---

## Goals

### Primary Goal
Create a prototype that demonstrates **simple CRUD operations** via conversational interface:
- Users can create entities: "Create an incident with title 'Fire at Building 5' and severity critical"
- Users can read/query entities: "Show me all critical incidents assigned to me"
- Users can update entities: "Update incident-123 to set severity to low"
- Users can delete entities: "Delete incident-456"

### Secondary Goals (Future)
- Power-user shortcuts for complex multi-step operations
- Intelligent assistance layer that explains available actions
- Autonomous agents for monitoring and automated responses

### Non-Goals (For Prototype)
- Authentication/authorization (hardcoded user for now)
- Streaming responses (can add later)
- Multi-tenant context switching
- Voice input/output

---

## Architecture

### High-Level Component Overview

```
┌─────────────────────────────────────────────────────────┐
│  Generated Vue Application (apps/emergency-mgmt)        │
│                                                         │
│  ┌──────────────────┐        ┌──────────────────────┐ │
│  │  Vue UI          │        │  ChatWidget.vue      │ │
│  │  (DataTables,    │        │  (Conversational UI) │ │
│  │   Forms, etc.)   │        │                      │ │
│  └──────────────────┘        └──────────┬───────────┘ │
│                                          │             │
│                                          │ POST /api/chat
│                                          ▼             │
│  ┌──────────────────────────────────────────────────┐ │
│  │  Express Backend (runtime/)                      │ │
│  │                                                  │ │
│  │  ┌──────────────┐    ┌──────────────────────┐  │ │
│  │  │ Chat         │───▶│ Claude API           │  │ │
│  │  │ Endpoint     │    │ (with MCP tools)     │  │ │
│  │  └──────────────┘    └──────────┬───────────┘  │ │
│  │                                  │              │ │
│  │                                  │ tool_use     │ │
│  │                                  ▼              │ │
│  │  ┌─────────────────────────────────────────┐   │ │
│  │  │ MCP Server (openapi-mcp-server)         │   │ │
│  │  │ - Loads: generated/api/openapi/*.yaml   │   │ │
│  │  │ - Translates tool calls to HTTP         │   │ │
│  │  └─────────────────┬───────────────────────┘   │ │
│  │                    │                            │ │
│  │                    │ HTTP (POST /incidents)     │ │
│  │                    ▼                            │ │
│  │  ┌─────────────────────────────────────────┐   │ │
│  │  │ Express API Routes                      │   │ │
│  │  │ (generated/api/routes/*.ts)             │   │ │
│  │  └─────────────────────────────────────────┘   │ │
│  └──────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Key Design Decisions

1. **Shared Package Architecture** - MCP integration lives in `packages/@cohesive/mcp`, not generated per-app
   - **Why:** DRY principle, single source of truth, easier to maintain/test, consistent across all apps
   - **Pattern:** Follows existing monorepo structure (`@cohesive/db`, `@cohesive/types`, `@cohesive/ui`)

2. **Server-Side MCP Proxy** - MCP server runs in the same process as the Express API, not as a separate service or client-side integration
   - **Why:** Self-contained, no external dependencies, enforces governance rules, simpler deployment

3. **Embedded Chat Widget** - Chat UI is embedded in the generated Vue application, not a standalone interface
   - **Why:** Users don't context-switch between apps, can toggle between clicking and conversing

4. **File-Based OpenAPI Discovery** - MCP server points to `generated/api/openapi/` directory and auto-discovers YAML files
   - **Why:** Zero merge logic needed, works immediately with existing per-entity file structure

5. **Minimal Code Generation** - Apps only add import statements, all logic lives in shared package
   - **Why:** Reduces generated code complexity, makes upgrades trivial (just bump package version)

6. **Opt-Out by Default** - All generated apps include MCP integration unless explicitly disabled with `--no-mcp` flag
   - **Why:** Faster prototyping, easier to iterate, can flip to opt-in once mature

---

## Technical Implementation

### Shared Package: `@cohesive/mcp`

All MCP integration logic lives in a shared npm package following the monorepo pattern.

#### Package Structure

```
packages/@cohesive/mcp/
├── package.json
├── tsconfig.json
├── README.md
├── src/
│   ├── index.ts                    # Backend exports
│   ├── server.ts                   # initializeMCP()
│   ├── chat-endpoint.ts            # createChatEndpoint()
│   ├── types.ts                    # TypeScript interfaces
│   ├── vue/
│   │   ├── index.ts                # Vue exports
│   │   ├── components/
│   │   │   └── ChatWidget.vue      # Reusable component
│   │   └── composables/
│   │       └── useChat.ts          # Shared composable
│   └── __tests__/
│       ├── server.test.ts
│       ├── chat-endpoint.test.ts
│       └── vue/
│           └── ChatWidget.test.ts
└── dist/                           # Built artifacts
```

### 1. MCP Server Integration (`packages/@cohesive/mcp/src/server.ts`)

```typescript
import { OpenAPIServer } from 'openapi-mcp-server';
import type { Express } from 'express';

export interface MCPOptions {
  openapiDir: string;
  baseURL?: string;
  userContext?: () => { userId: string; tenantId: string };
}

/**
 * Initialize MCP server for a generated governance application.
 * Auto-discovers OpenAPI specs and registers with Express app.
 */
export function initializeMCP(app: Express, options: MCPOptions): void {
  const { openapiDir, baseURL = 'http://localhost:3000/api/v1', userContext } = options;

  // Initialize OpenAPI MCP server
  const mcpServer = new OpenAPIServer({
    specsDirectory: openapiDir,
    baseURL,
    autoDiscovery: true
  });

  // Store in app locals for chat endpoint access
  app.locals.mcpServer = mcpServer;
  app.locals.mcpUserContext = userContext;

  console.log(`[MCP] Initialized with OpenAPI specs from ${openapiDir}`);
  console.log(`[MCP] Base URL: ${baseURL}`);
}
```

**Key Features:**
- Single function to initialize MCP server
- Configurable via options object
- Auto-discovers all YAML files in directory
- Stores references in `app.locals` for middleware access

### 2. Chat Endpoint Factory (`packages/@cohesive/mcp/src/chat-endpoint.ts`)

```typescript
import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import rateLimit from 'express-rate-limit';
import type { ChatMessage, ChatRequest } from './types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Rate limiter: 10 requests per minute
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many chat requests, please try again later'
});

/**
 * Creates an Express router for chat endpoint.
 * Proxies to Claude API with MCP tools enabled.
 */
export function createChatEndpoint(): Router {
  const router = Router();

  router.post('/', chatLimiter, async (req, res) => {
    const { message, history } = req.body as ChatRequest;
    const mcpServer = req.app.locals.mcpServer;
    const userContext = req.app.locals.mcpUserContext?.() || {
      userId: 'prototype-user-123',
      tenantId: 'tenant-1'
    };

    if (!mcpServer) {
      return res.status(500).json({ error: 'MCP server not initialized' });
    }

    try {
      // Build message history
      const messages = [
        ...history.map(msg => ({ role: msg.role, content: msg.content })),
        { role: 'user', content: message }
      ];

      // Call Claude with MCP tools
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5',
        max_tokens: 4096,
        messages,
        tools: mcpServer.getTools()
      });

      // Handle tool calls
      const toolResults = [];
      for (const block of response.content) {
        if (block.type === 'tool_use') {
          try {
            const result = await mcpServer.executeTool(
              block.name,
              block.input,
              {
                headers: {
                  'X-User-ID': userContext.userId,
                  'X-Tenant-ID': userContext.tenantId
                }
              }
            );

            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: JSON.stringify(result)
            });
          } catch (error: any) {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              is_error: true,
              content: JSON.stringify({
                error: error.message,
                status: error.status,
                details: error.response?.data
              })
            });
          }
        }
      }

      // Send tool results back to Claude if needed
      let finalResponse = response;
      if (toolResults.length > 0) {
        finalResponse = await anthropic.messages.create({
          model: 'claude-sonnet-4-5',
          max_tokens: 4096,
          messages: [
            ...messages,
            { role: 'assistant', content: response.content },
            { role: 'user', content: toolResults }
          ]
        });
      }

      // Extract text response
      const textContent = finalResponse.content.find(b => b.type === 'text');

      res.json({
        message: {
          role: 'assistant',
          content: textContent?.text || 'I apologize, but I encountered an issue.'
        }
      });

    } catch (error: any) {
      console.error('[Chat] Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
```

**Key Features:**
- Factory function returns configured Express router
- Built-in rate limiting (10 req/min)
- Retrieves user context from app locals (or uses prototype default)
- Comprehensive error handling with user-friendly messages

### 3. Vue Chat Widget (`packages/@cohesive/mcp/src/vue/components/ChatWidget.vue`)

Reusable Vue component that apps import directly:

```vue
<template>
  <div class="chat-widget" :class="{ expanded: isExpanded }">
    <button @click="toggleChat" class="chat-toggle" aria-label="Toggle AI Assistant">
      <i class="pi pi-comments" />
    </button>

    <div v-if="isExpanded" class="chat-panel card">
      <div class="chat-header card-header">
        <h3 class="text-lg font-semibold">AI Assistant</h3>
        <button @click="toggleChat" aria-label="Close chat">
          <i class="pi pi-times" />
        </button>
      </div>

      <div class="chat-messages card-content" ref="messagesContainer">
        <div v-for="msg in messages" :key="msg.id" :class="['message', msg.role]">
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-time">{{ formatTime(msg.timestamp) }}</div>
        </div>

        <div v-if="isLoading" class="message assistant loading">
          <div class="message-content">
            <i class="pi pi-spin pi-spinner" /> Thinking...
          </div>
        </div>
      </div>

      <div class="chat-input card-footer">
        <input
          v-model="inputMessage"
          @keyup.enter="sendMessage"
          :disabled="isLoading"
          placeholder="Ask me anything or describe what you'd like to do..."
          class="form-control"
        />
        <button
          @click="sendMessage"
          :disabled="isLoading || !inputMessage.trim()"
          class="btn btn-primary"
        >
          <i class="pi pi-send" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { useChat } from '../composables/useChat';

const { messages, isLoading, sendMessage: sendChatMessage } = useChat();

const isExpanded = ref(false);
const inputMessage = ref('');
const messagesContainer = ref<HTMLElement | null>(null);

function toggleChat() {
  isExpanded.value = !isExpanded.value;
  if (isExpanded.value) {
    nextTick(() => scrollToBottom());
  }
}

async function sendMessage() {
  if (!inputMessage.value.trim() || isLoading.value) return;

  const message = inputMessage.value;
  inputMessage.value = '';

  await sendChatMessage(message);
  nextTick(() => scrollToBottom());
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
}

function formatTime(timestamp: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric'
  }).format(timestamp);
}
</script>

<style scoped>
/* Styles use @cohesive/ui design tokens */
.chat-widget {
  position: fixed;
  bottom: var(--spacing-lg);
  right: var(--spacing-lg);
  z-index: 1000;
}

.chat-toggle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.chat-toggle:hover {
  background: var(--color-primary-dark);
  transform: scale(1.05);
}

.chat-panel {
  position: absolute;
  bottom: 72px;
  right: 0;
  width: 400px;
  height: 600px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

/* ... rest of styles using design system tokens ... */
</style>
```

### 4. Chat Composable (`packages/@cohesive/mcp/src/vue/composables/useChat.ts`)

```typescript
import { ref, computed } from 'vue';
import axios from 'axios';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const messages = ref<Message[]>([]);
const isLoading = ref(false);

export function useChat() {
  const sendMessage = async (content: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    };
    messages.value.push(userMessage);

    isLoading.value = true;

    try {
      const history = messages.value
        .slice(0, -1)
        .map(msg => ({ role: msg.role, content: msg.content }));

      const response = await axios.post('/api/chat', {
        message: content,
        history
      });

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.data.message.content,
        timestamp: new Date()
      };
      messages.value.push(assistantMessage);

    } catch (error: any) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I apologize, but I encountered an error: ${error.message}`,
        timestamp: new Date()
      };
      messages.value.push(errorMessage);
    } finally {
      isLoading.value = false;
    }
  };

  const clearMessages = () => {
    messages.value = [];
  };

  return {
    messages: computed(() => messages.value),
    isLoading: computed(() => isLoading.value),
    sendMessage,
    clearMessages
  };
}
```

### 5. Package Exports (`packages/@cohesive/mcp/src/index.ts`)

```typescript
// Backend exports
export { initializeMCP } from './server';
export { createChatEndpoint } from './chat-endpoint';
export type { MCPOptions, ChatMessage, ChatRequest } from './types';

// Note: Vue components exported from '@cohesive/mcp/vue'
```

### 6. Vue Exports (`packages/@cohesive/mcp/src/vue/index.ts`)

```typescript
export { default as ChatWidget } from './components/ChatWidget.vue';
export { useChat } from './composables/useChat';
export type { Message } from './composables/useChat';
```

### 7. Package Dependencies (`packages/@cohesive/mcp/package.json`)

```json
{
  "name": "@cohesive/mcp",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "types": "./dist/index.d.ts"
    },
    "./vue": {
      "import": "./dist/vue/index.js",
      "types": "./dist/vue/index.d.ts"
    }
  },
  "scripts": {
    "build": "tsc && vue-tsc",
    "test": "vitest"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.20.0",
    "@modelcontextprotocol/sdk": "^0.5.0",
    "openapi-mcp-server": "^1.0.0",
    "express-rate-limit": "^7.1.5"
  },
  "peerDependencies": {
    "express": "^5.0.0",
    "vue": "^3.4.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "vitest": "^1.2.0",
    "vue-tsc": "^1.8.27"
  }
}
```

---

## Message Flow & Tool Execution

### Detailed Flow Example

**User Input:** "Create an incident with title 'Fire in Building 5' and severity critical"

**Step-by-Step:**

1. **Vue Chat Widget** → User types message, clicks Send
   - `ChatWidget.vue` calls `sendMessage()` from `useChat` composable
   - Message added to local state, displayed in UI

2. **Chat Composable** → Makes HTTP request
   - `POST /api/chat` with `{ message, history }`

3. **Chat Endpoint** → Calls Claude API
   - Builds message array from history + new message
   - Includes MCP tools from `mcpServer.getTools()`
   - Sends to Claude API

4. **Claude Analyzes** → Decides to use tool
   - Recognizes user wants to create an incident
   - Returns `tool_use` block:
     ```json
     {
       "type": "tool_use",
       "name": "createIncident",
       "input": {
         "title": "Fire in Building 5",
         "severity": "critical"
       }
     }
     ```

5. **Chat Endpoint** → Executes tool via MCP
   - Detects `tool_use` in response
   - Calls `mcpServer.executeTool('createIncident', input, { headers })`
   - Injects hardcoded user headers: `X-User-ID: prototype-user-123`

6. **MCP Server** → Translates to HTTP request
   - Looks up `createIncident` operation in OpenAPI spec
   - Maps to `POST http://localhost:3000/api/v1/incidents`
   - Builds request with input as JSON body
   - Adds authentication headers

7. **Express API Route** → Handles request normally
   - `POST /api/v1/incidents` route (generated)
   - Validates with Zod schema
   - Calls repository `create()` method
   - Inserts into database
   - Returns created incident JSON

8. **Response Flows Back** → MCP → Claude
   - MCP server receives API response
   - Returns as `tool_result` to chat endpoint
   - Chat endpoint sends tool result back to Claude

9. **Claude Summarizes** → Natural language response
   - Claude receives successful tool result
   - Generates user-friendly message: "I've created incident #INC-001 'Fire in Building 5' with critical severity. The incident has been logged and is now visible in your incidents list."

10. **Chat Endpoint** → Returns to client
    - Sends assistant message back to Vue widget
    - Widget displays response in chat panel

---

## Error Handling & Edge Cases

### 1. API Call Failures (400/404/500)

```typescript
// In chat endpoint tool execution
try {
  const result = await mcpServer.executeTool(toolUse.name, toolUse.input);
  toolResults.push({
    type: 'tool_result',
    tool_use_id: toolUse.id,
    content: JSON.stringify(result)
  });
} catch (error: any) {
  // Pass error back to Claude so it can explain to user
  toolResults.push({
    type: 'tool_result',
    tool_use_id: toolUse.id,
    is_error: true,
    content: JSON.stringify({
      error: error.message,
      status: error.status,
      details: error.response?.data
    })
  });
}
```

**User Experience:**
- User: "Create an incident with severity super-critical"
- Claude receives error: `{ error: "Validation failed", status: 400, details: { severity: "must be one of: low, medium, critical" } }`
- Claude responds: "I couldn't create that incident because the severity must be one of: low, medium, or critical. You provided 'super-critical'. Would you like to try again with one of the valid options?"

### 2. Validation Failures

Your Zod schemas reject invalid input → 400 response → MCP passes error to Claude → Claude explains validation rules and asks for correction.

**Example:**
- User: "Create an incident without a title"
- API returns: `400 { error: "title is required" }`
- Claude responds: "I need a title for the incident. What should I call it?"

### 3. Ambiguous User Input

Claude asks clarifying questions before attempting tool calls:

**Example:**
- User: "Create an incident"
- Claude: "I can create an incident for you. I'll need a few details:
  - What's the title of the incident?
  - What's the severity level (low, medium, or critical)?"

### 4. Tool Not Found

User asks for capability not in OpenAPI spec:

**Example:**
- User: "Send an email to all responders"
- Claude: "I don't have the ability to send emails with this application. I can help you with incidents, locations, resources, responders, and teams. What would you like to do with those?"

### 5. Network/Timeout Issues

```typescript
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 30000);

try {
  const response = await anthropic.messages.create(
    { /* ... */ },
    { signal: controller.signal }
  );
} catch (error: any) {
  if (error.name === 'AbortError') {
    return res.status(504).json({
      error: 'Request timeout - the operation took too long'
    });
  }
  throw error;
}
```

### 6. Concurrent Requests

For prototype, no special handling needed. Future optimization: queue requests per user session to maintain conversation coherence.

### 7. Rate Limiting

Add basic rate limiting to chat endpoint:

```typescript
import rateLimit from 'express-rate-limit';

const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute per IP
  message: 'Too many chat requests, please try again later'
});

router.post('/', chatLimiter, async (req, res) => { /* ... */ });
```

---

## Generation Strategy & Integration

With the shared package architecture, code generation becomes **minimal** - only adding import statements and configuration.

### What Gets Generated (Minimal)

The bootstrap/generation process only modifies two existing files:

1. **`apps/{app}/runtime/server.ts`** - Adds 3 lines to initialize MCP
2. **`apps/{app}/generated/web/layouts/MainLayout.vue`** - Adds 2 lines to include chat widget

**No new files are generated** - everything comes from the `@cohesive/mcp` package.

### Updated Bootstrap Process

#### 1. Modify `scripts/init-app.ts`

```typescript
async function initializeApp(appName: string, options: { noMcp?: boolean }) {
  // ... existing bootstrap logic ...

  // Add @cohesive/mcp dependency to package.json
  if (!options.noMcp) {
    console.log('Adding MCP integration...');
    await addMCPDependency(appName);
    await updateServerFile(appName);
    await updateMainLayout(appName);
  }

  console.log('✓ Application initialized');
}

async function addMCPDependency(appName: string) {
  const packageJsonPath = join('apps', appName, 'package.json');
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf-8'));

  packageJson.dependencies = {
    ...packageJson.dependencies,
    '@cohesive/mcp': 'workspace:*'
  };

  await writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));
}
```

#### 2. Update Server File

The `updateServerFile()` function adds MCP initialization to `runtime/server.ts`:

```typescript
async function updateServerFile(appName: string) {
  const serverPath = join('apps', appName, 'runtime', 'server.ts');
  let content = await readFile(serverPath, 'utf-8');

  // Add import at top
  const importStatement = `import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';\n`;
  content = importStatement + content;

  // Add initialization after Express app creation
  const mcpInit = `
// Initialize MCP integration (conversational AI)
initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
  userContext: () => ({
    userId: 'prototype-user-123',
    tenantId: 'tenant-1'
  })
});

// Register chat endpoint
app.use('/api/chat', createChatEndpoint());
`;

  // Insert before app.listen()
  content = content.replace(
    /app\.listen\(/,
    mcpInit + '\napp.listen('
  );

  await writeFile(serverPath, content);
  console.log('  ✓ Updated server.ts with MCP integration');
}
```

#### 3. Update MainLayout.vue

The `updateMainLayout()` function adds the chat widget to the Vue layout:

```typescript
async function updateMainLayout(appName: string) {
  const layoutPath = join('apps', appName, 'generated', 'web', 'layouts', 'MainLayout.vue');
  let content = await readFile(layoutPath, 'utf-8');

  // Add import in <script setup>
  const importStatement = `import { ChatWidget } from '@cohesive/mcp/vue';\n`;
  content = content.replace(
    /<script setup( lang="ts")?>/,
    `<script setup$1>\n${importStatement}`
  );

  // Add component before closing </template>
  content = content.replace(
    /<\/template>/,
    '  <ChatWidget />\n</template>'
  );

  await writeFile(layoutPath, content);
  console.log('  ✓ Updated MainLayout.vue with ChatWidget');
}
```

### File Structure After Bootstrap

```
packages/@cohesive/mcp/              # NEW: Shared package
├── src/
│   ├── server.ts
│   ├── chat-endpoint.ts
│   ├── types.ts
│   └── vue/
│       ├── components/ChatWidget.vue
│       └── composables/useChat.ts
└── dist/                            # Built artifacts

apps/emergency-mgmt/
├── runtime/
│   ├── server.ts               # UPDATED: 3 lines added (import + init)
│   └── ...
├── generated/
│   ├── api/
│   │   └── openapi/            # EXISTING: Auto-discovered by MCP
│   │       ├── incidents.yaml
│   │       ├── locations.yaml
│   │       └── ...
│   └── web/
│       └── layouts/
│           └── MainLayout.vue  # UPDATED: 2 lines added (import + component)
├── package.json                # UPDATED: Adds "@cohesive/mcp": "workspace:*"
└── .env                        # USER ADDS: ANTHROPIC_API_KEY
```

### Example: Generated `runtime/server.ts`

```typescript
import express from 'express';
import path from 'path';
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';  // ← ADDED
// ... other imports ...

const app = express();

// ... middleware setup ...

// Initialize MCP integration (conversational AI)  ← ADDED
initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
  userContext: () => ({
    userId: 'prototype-user-123',
    tenantId: 'tenant-1'
  })
});

// Register chat endpoint  ← ADDED
app.use('/api/chat', createChatEndpoint());

// ... API routes ...

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### Example: Generated `MainLayout.vue`

```vue
<script setup lang="ts">
import { ChatWidget } from '@cohesive/mcp/vue';  // ← ADDED
import Sidebar from '../components/Sidebar.vue';
// ... other imports ...
</script>

<template>
  <div class="app-layout">
    <Sidebar />
    <main class="main-content">
      <router-view />
    </main>
    <ChatWidget />  <!-- ← ADDED -->
  </div>
</template>
```

### Dependencies in `apps/{app}/package.json`

```json
{
  "dependencies": {
    "@cohesive/mcp": "workspace:*",  // ← ADDED (workspace link)
    "@cohesive/db": "workspace:*",
    "@cohesive/types": "workspace:*",
    "@cohesive/ui": "workspace:*",
    "express": "^5.2.1",
    "vue": "^3.4.0",
    "axios": "^1.6.0"
  }
}
```

**Note:** The `@cohesive/mcp` package itself depends on Anthropic SDK, MCP SDK, etc. Apps don't need to add these directly.

---

## Testing Strategy

### 1. Unit Tests for Shared Package

Tests live in the `@cohesive/mcp` package, not in generated apps.

#### Server Integration Tests

```typescript
// packages/@cohesive/mcp/src/__tests__/server.test.ts
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import { initializeMCP } from '../server';
import type { MCPOptions } from '../types';

describe('initializeMCP', () => {
  it('should initialize MCP server with correct options', () => {
    const app = express();
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi',
      baseURL: 'http://localhost:3000/api/v1',
      userContext: () => ({ userId: 'user-1', tenantId: 'tenant-1' })
    };

    initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
    expect(app.locals.mcpUserContext).toBe(options.userContext);
  });

  it('should use default baseURL if not provided', () => {
    const app = express();
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
  });
});
```

#### Chat Endpoint Tests

```typescript
// packages/@cohesive/mcp/src/__tests__/chat-endpoint.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createChatEndpoint } from '../chat-endpoint';

// Mock Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn(() => ({
    messages: {
      create: vi.fn()
    }
  }))
}));

describe('createChatEndpoint', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());

    // Mock MCP server
    app.locals.mcpServer = {
      getTools: vi.fn(() => []),
      executeTool: vi.fn(() => Promise.resolve({ success: true }))
    };

    app.use('/chat', createChatEndpoint());
  });

  it('should return 500 if MCP server not initialized', async () => {
    const appWithoutMCP = express();
    appWithoutMCP.use(express.json());
    appWithoutMCP.use('/chat', createChatEndpoint());

    const response = await request(appWithoutMCP)
      .post('/chat')
      .send({ message: 'test', history: [] });

    expect(response.status).toBe(500);
    expect(response.body.error).toContain('MCP server not initialized');
  });

  it('should handle chat request with empty history', async () => {
    const response = await request(app)
      .post('/chat')
      .send({
        message: 'Hello',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message');
  });
});
```

#### Vue Component Tests

```typescript
// packages/@cohesive/mcp/src/vue/__tests__/ChatWidget.test.ts
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ChatWidget from '../components/ChatWidget.vue';

describe('ChatWidget', () => {
  it('should render chat toggle button', () => {
    const wrapper = mount(ChatWidget);
    expect(wrapper.find('.chat-toggle').exists()).toBe(true);
  });

  it('should expand chat panel when toggle clicked', async () => {
    const wrapper = mount(ChatWidget);

    expect(wrapper.find('.chat-panel').exists()).toBe(false);

    await wrapper.find('.chat-toggle').trigger('click');

    expect(wrapper.find('.chat-panel').exists()).toBe(true);
  });

  it('should disable send button when input is empty', () => {
    const wrapper = mount(ChatWidget);
    const sendButton = wrapper.find('.chat-input button');

    expect(sendButton.attributes('disabled')).toBeDefined();
  });
});
```

### 2. Bootstrap Integration Tests

Test that the bootstrap process correctly adds MCP imports:

```typescript
// tests/bootstrap/mcp-integration.test.ts
import { describe, it, expect } from 'vitest';
import { readFile } from 'fs/promises';
import { execSync } from 'child_process';
import { join } from 'path';

describe('MCP Bootstrap Integration', () => {
  it('should add MCP dependency to package.json', async () => {
    execSync('npm run init-app test-mcp-app');

    const packageJson = JSON.parse(
      await readFile('apps/test-mcp-app/package.json', 'utf-8')
    );

    expect(packageJson.dependencies).toHaveProperty('@cohesive/mcp');
    expect(packageJson.dependencies['@cohesive/mcp']).toBe('workspace:*');
  });

  it('should update server.ts with MCP initialization', async () => {
    const serverContent = await readFile(
      'apps/test-mcp-app/runtime/server.ts',
      'utf-8'
    );

    expect(serverContent).toContain('import { initializeMCP, createChatEndpoint }');
    expect(serverContent).toContain('initializeMCP(app,');
    expect(serverContent).toContain("app.use('/api/chat', createChatEndpoint())");
  });

  it('should update MainLayout.vue with ChatWidget', async () => {
    const layoutContent = await readFile(
      'apps/test-mcp-app/generated/web/layouts/MainLayout.vue',
      'utf-8'
    );

    expect(layoutContent).toContain("import { ChatWidget } from '@cohesive/mcp/vue'");
    expect(layoutContent).toContain('<ChatWidget />');
  });
});
```

### 2. Integration Tests for Chat Flow

```typescript
// apps/emergency-mgmt/tests/integration/chat.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../runtime/server';
import { pool } from '../../runtime/database';

describe('Chat Integration', () => {
  beforeAll(async () => {
    // Setup test database
    await pool.query('BEGIN');
  });

  afterAll(async () => {
    await pool.query('ROLLBACK');
    await pool.end();
  });

  it('should create incident via chat', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with title "Test Fire" and severity critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.role).toBe('assistant');
    expect(response.body.message.content).toContain('created');

    // Verify incident was actually created in database
    const result = await pool.query(
      'SELECT * FROM incidents WHERE title = $1',
      ['Test Fire']
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].severity).toBe('critical');
  });

  it('should handle validation errors gracefully', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with severity super-critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('severity must be one of');
    expect(response.body.message.content).toMatch(/low|medium|critical/);
  });

  it('should query incidents', async () => {
    // Create test incident first
    await pool.query(
      'INSERT INTO incidents (id, title, severity, tenant_id) VALUES ($1, $2, $3, $4)',
      [crypto.randomUUID(), 'Test Query', 'low', 'tenant-1']
    );

    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Show me all incidents',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('Test Query');
  });

  it('should maintain conversation context', async () => {
    const response1 = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with title "Context Test"',
        history: []
      });

    expect(response1.status).toBe(200);

    const response2 = await request(app)
      .post('/api/chat')
      .send({
        message: 'What severity did I set?',
        history: [
          { role: 'user', content: 'Create an incident with title "Context Test"' },
          { role: 'assistant', content: response1.body.message.content }
        ]
      });

    expect(response2.status).toBe(200);
    // Claude should reference the previous conversation
  });
});
```

### 3. Manual Verification Checklist

**Setup:**
- [ ] Clone repo and navigate to project
- [ ] Run `npm install` in root
- [ ] Run `npm run init-app emergency-mgmt` (MCP enabled by default)
- [ ] Add `ANTHROPIC_API_KEY=sk-...` to `apps/emergency-mgmt/.env`
- [ ] Run `cd apps/emergency-mgmt && npm install`
- [ ] Run `npm run migrate` to set up database
- [ ] Run `npm run dev` to start server

**Basic Chat Functionality:**
- [ ] Open browser to `http://localhost:5173`
- [ ] Verify chat button appears in bottom-right corner
- [ ] Click chat button, panel expands
- [ ] Type "Hello" and press Enter
- [ ] Verify Claude responds conversationally

**Read Operations:**
- [ ] Type: "Show me all incidents"
- [ ] Verify: Claude calls `GET /api/v1/incidents` and displays results
- [ ] Type: "How many incidents are there?"
- [ ] Verify: Claude provides count

**Create Operations:**
- [ ] Type: "Create an incident with title 'Test Fire' and severity critical"
- [ ] Verify: Claude confirms creation with incident ID
- [ ] Navigate to Incidents page in UI
- [ ] Verify: "Test Fire" incident appears in list

**Update Operations:**
- [ ] Type: "Update incident [ID] to set severity to low"
- [ ] Verify: Claude confirms update
- [ ] Refresh incidents page
- [ ] Verify: Severity changed to "low"

**Error Handling:**
- [ ] Type: "Create an incident with severity super-critical"
- [ ] Verify: Claude explains valid severity values
- [ ] Type: "Create an incident" (missing required fields)
- [ ] Verify: Claude asks for missing information

**Conversation Context:**
- [ ] Type: "Create an incident called 'Context Test' with low severity"
- [ ] Type: "What did I just create?"
- [ ] Verify: Claude references the previous incident by name

**Multiple Entity Types:**
- [ ] Type: "Show me all locations"
- [ ] Verify: Claude calls correct endpoint
- [ ] Type: "Create a location called 'Building 5'"
- [ ] Verify: Claude creates location successfully

---

## Future Expansion Paths

### Phase 2: Enhanced User Experience

1. **Streaming Responses**
   - Use Server-Sent Events (SSE) for real-time streaming
   - Show Claude's response as it's being generated
   - Improves perceived performance for longer responses

2. **Rich Message Formatting**
   - Markdown rendering in chat messages
   - Syntax highlighting for code/JSON
   - Inline tables for query results
   - Buttons for quick actions ("Assign to me", "Mark as resolved")

3. **Voice Input/Output**
   - Web Speech API for voice commands
   - Text-to-speech for Claude's responses
   - Useful for hands-free operation in emergency scenarios

### Phase 3: Intelligence & Automation

1. **Multi-Step Operations**
   - User: "Find all unassigned critical incidents and assign them to available responders"
   - Claude executes multiple API calls, applies business logic

2. **Proactive Assistance**
   - Chat widget shows suggestions based on current page
   - "I noticed incident #123 is approaching its SLA. Would you like to escalate it?"

3. **Background Agents**
   - Monitor conditions and take automated actions
   - "Auto-escalate incidents that breach SLA"
   - "Notify me when resources are running low"

### Phase 4: Authentication & Security

1. **Pass-Through Authentication**
   - Replace hardcoded user with real session token
   - MCP tool calls inherit user's RBAC permissions
   - Audit trail shows actual user, not "prototype-user-123"

2. **Action Confirmation**
   - Require explicit confirmation for destructive operations
   - Preview changes before applying: "I'll delete incident #123. Confirm?"

3. **Audit Logging**
   - Log all Claude-initiated API calls
   - Track what users asked vs what Claude executed
   - CISO-level accountability

### Phase 5: Cross-App Integration

1. **Multi-App Context**
   - Claude can query/modify multiple governance apps
   - "Show me all incidents from emergency-mgmt and related work orders from facilities-mgmt"

2. **Workflow Orchestration**
   - Complex workflows spanning multiple apps
   - "When an incident is resolved, create a completion report in documents-mgmt"

3. **Unified Chat**
   - Single chat interface across all user's apps
   - Claude routes requests to appropriate app's API

### Phase 6: Advanced AI Features

1. **Natural Language Queries**
   - Complex filters: "Show me critical incidents assigned to responders in Building 5 created in the last 48 hours"
   - Claude translates to API query parameters

2. **Data Analysis**
   - "What's the average response time for critical incidents this month?"
   - Claude queries data and performs calculations

3. **Recommendations**
   - "Based on current incident load, should I call in additional responders?"
   - Claude analyzes patterns and suggests actions

---

## Open Questions

1. **Claude API Costs** - Each chat message costs ~$0.03-0.10 depending on tool usage. Should we implement cost controls or quotas?

2. **Conversation Persistence** - Should conversations be saved to database so users can resume later, or always start fresh?

3. **Multi-Tenancy** - When we add real auth, how does Claude know which tenant's data to query? (Likely: extract from user session token)

4. **Model Selection** - Start with Sonnet 4.5 for balance of speed/intelligence, or offer users a choice (Haiku for speed, Opus for complex reasoning)?

5. **Rate Limiting** - Current design: 10 requests/minute per IP. Is this too restrictive for power users?

6. **Offline Mode** - Should chat widget degrade gracefully if backend is unreachable, or just show error?

---

## Success Criteria

**Prototype is successful if:**
- [ ] Generated emergency-mgmt app includes working chat widget
- [ ] Users can create/read/update/delete incidents via natural language
- [ ] Validation errors are explained clearly by Claude
- [ ] Conversation context is maintained across multiple messages
- [ ] Chat widget integrates seamlessly with existing Vue UI (design system, styling)
- [ ] All generator tests pass (including new MCP generator tests)
- [ ] Integration tests verify end-to-end chat → API flow
- [ ] Manual verification checklist passes 100%

**Prototype proves the concept if:**
- [ ] Non-technical users can successfully create incidents without training
- [ ] Users prefer chat for quick operations (faster than clicking through forms)
- [ ] Error messages are clearer than raw API validation errors
- [ ] No security regressions (hardcoded user doesn't leak data between tenants)

---

## Timeline Estimate

**With Shared Package Architecture (Simpler & Faster)**

**Phase 1: Package Implementation** (2-3 days)
- Day 1: Create `@cohesive/mcp` package structure + server integration + tests
- Day 2: Chat endpoint factory + Vue components (ChatWidget, useChat composable)
- Day 3: Package testing + build configuration

**Phase 2: Bootstrap Integration** (1-2 days)
- Day 1: Update `init-app` script to modify server.ts and MainLayout.vue
- Day 2: Bootstrap integration tests + manual verification

**Phase 3: Refinement** (1-2 days)
- Polish UI/UX based on feedback
- Improve error messages
- Write comprehensive package tests

**Total: 4-7 days for working prototype** (reduced from 5-8 days)

**Why faster:**
- No code generation logic needed (just import statement injection)
- Package can be developed/tested independently
- Easier to iterate (change package, not generators)
- Less integration complexity

---

## References

- [OpenAPI MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/openapi)
- [Anthropic API Documentation](https://docs.anthropic.com/en/api)
- [MCP Protocol Specification](https://spec.modelcontextprotocol.io/)
- [Cohesive Platform Architecture](../../CLAUDE.md)

---

## Implementation Notes

**Completion Date:** 2026-02-06

**Package Location:** `packages/@cohesive/mcp`

**Key Files:**
- `src/server.ts` - MCP server initialization
- `src/chat-endpoint.ts` - Chat API endpoint factory
- `src/vue/components/ChatWidget.vue` - Chat UI component
- `src/vue/composables/useChat.ts` - Chat state management

**Test Coverage:**
- Unit tests: `src/__tests__/` (server, chat-endpoint, useChat, ChatWidget)
- Integration tests: `apps/emergency-mgmt/custom/tests/integration/mcp-chat.test.ts`

**Verified In:** emergency-mgmt app

**Next Steps:**
- Add authentication pass-through when auth layer is implemented
- Add streaming responses for better UX
- Consider voice input/output for emergency scenarios
- Monitor API costs and implement quotas if needed
