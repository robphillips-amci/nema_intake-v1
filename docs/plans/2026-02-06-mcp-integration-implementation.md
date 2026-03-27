# MCP Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement @cohesive/mcp shared package that enables conversational AI interface for generated governance applications via Claude + OpenAPI MCP Server.

**Architecture:** Shared npm package in monorepo following @cohesive/db pattern. Backend exports (initializeMCP, createChatEndpoint) and Vue exports (ChatWidget component, useChat composable). Apps import directly with zero code generation - just add 3 lines to server.ts and 2 lines to MainLayout.vue.

**Tech Stack:** TypeScript, Express, Anthropic SDK, openapi-mcp-server, Vue 3 Composition API, express-rate-limit

**Design Reference:** `docs/plans/2026-02-06-openapi-mcp-integration-design.md`

---

## Task 1: Package Bootstrap & TypeScript Types

**Goal:** Create package structure with TypeScript configuration and type definitions.

**Files:**
- Create: `packages/@cohesive/mcp/package.json`
- Create: `packages/@cohesive/mcp/tsconfig.json`
- Create: `packages/@cohesive/mcp/src/types.ts`
- Create: `packages/@cohesive/mcp/src/index.ts`
- Create: `packages/@cohesive/mcp/.gitignore`

### Step 1: Create package directory structure

```bash
mkdir -p packages/@cohesive/mcp/src/vue/components
mkdir -p packages/@cohesive/mcp/src/vue/composables
mkdir -p packages/@cohesive/mcp/src/__tests__/vue
```

### Step 2: Create package.json

Create: `packages/@cohesive/mcp/package.json`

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
    "build": "tsc",
    "dev": "tsc --watch",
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
    "@types/express": "^4.17.21",
    "@types/node": "^20.11.5",
    "@vue/test-utils": "^2.4.3",
    "typescript": "^5.3.3",
    "vitest": "^1.2.0",
    "vue-tsc": "^1.8.27",
    "happy-dom": "^12.10.3"
  }
}
```

### Step 3: Create tsconfig.json

Create: `packages/@cohesive/mcp/tsconfig.json`

```json
{
  "extends": "../../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "jsx": "preserve",
    "jsxImportSource": "vue"
  },
  "include": ["src/**/*"],
  "exclude": ["src/**/*.test.ts", "src/**/__tests__"]
}
```

### Step 4: Create TypeScript type definitions

Create: `packages/@cohesive/mcp/src/types.ts`

```typescript
import type { Express } from 'express';

/**
 * Configuration options for MCP initialization
 */
export interface MCPOptions {
  /** Directory containing OpenAPI YAML spec files */
  openapiDir: string;
  /** Base URL for API calls (default: http://localhost:3000/api/v1) */
  baseURL?: string;
  /** Function returning user context for API calls */
  userContext?: () => UserContext;
}

/**
 * User context injected into MCP tool calls
 */
export interface UserContext {
  userId: string;
  tenantId: string;
}

/**
 * Chat message in conversation history
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Request payload for chat endpoint
 */
export interface ChatRequest {
  message: string;
  history: ChatMessage[];
}

/**
 * Response payload from chat endpoint
 */
export interface ChatResponse {
  message: {
    role: 'assistant';
    content: string;
  };
}
```

### Step 5: Create index.ts barrel export

Create: `packages/@cohesive/mcp/src/index.ts`

```typescript
// Backend exports
export { initializeMCP } from './server';
export { createChatEndpoint } from './chat-endpoint';
export type {
  MCPOptions,
  UserContext,
  ChatMessage,
  ChatRequest,
  ChatResponse
} from './types';
```

### Step 6: Create .gitignore

Create: `packages/@cohesive/mcp/.gitignore`

```
dist/
node_modules/
*.log
.DS_Store
```

### Step 7: Install dependencies

```bash
cd packages/@cohesive/mcp
npm install
```

Expected: Dependencies installed successfully

### Step 8: Commit

```bash
git add packages/@cohesive/mcp/
git commit -m "feat(mcp): bootstrap @cohesive/mcp package with types

- Add package.json with Anthropic SDK, MCP SDK, openapi-mcp-server
- Configure TypeScript with Vue JSX support
- Define core interfaces: MCPOptions, ChatMessage, ChatRequest
- Set up dual exports: backend (.) and Vue (./vue)
- Follow @cohesive/db monorepo pattern

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: MCP Server Integration (Backend Core)

**Goal:** Implement initializeMCP() function that initializes OpenAPI MCP server and registers with Express app.

**Files:**
- Create: `packages/@cohesive/mcp/src/server.ts`
- Create: `packages/@cohesive/mcp/src/__tests__/server.test.ts`

### Step 1: Write the failing test

Create: `packages/@cohesive/mcp/src/__tests__/server.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import { initializeMCP } from '../server';
import type { MCPOptions } from '../types';

// Mock openapi-mcp-server
vi.mock('openapi-mcp-server', () => ({
  OpenAPIServer: vi.fn().mockImplementation(() => ({
    getTools: vi.fn(() => []),
    executeTool: vi.fn(() => Promise.resolve({ success: true }))
  }))
}));

describe('initializeMCP', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
  });

  it('should initialize MCP server with correct options', () => {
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
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
  });

  it('should store mcpServer in app.locals', () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
    expect(app.locals.mcpServer.getTools).toBeDefined();
    expect(app.locals.mcpServer.executeTool).toBeDefined();
  });
});
```

### Step 2: Run test to verify it fails

```bash
cd packages/@cohesive/mcp
npm test -- server.test.ts
```

Expected: FAIL - "Cannot find module '../server'"

### Step 3: Write minimal implementation

Create: `packages/@cohesive/mcp/src/server.ts`

```typescript
import { OpenAPIServer } from 'openapi-mcp-server';
import type { Express } from 'express';
import type { MCPOptions } from './types';

/**
 * Initialize MCP server for a generated governance application.
 * Auto-discovers OpenAPI specs and registers with Express app.
 *
 * @param app - Express application instance
 * @param options - MCP configuration options
 *
 * @example
 * ```typescript
 * initializeMCP(app, {
 *   openapiDir: path.join(__dirname, '../generated/api/openapi'),
 *   baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
 *   userContext: () => ({ userId: 'user-123', tenantId: 'tenant-1' })
 * });
 * ```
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

### Step 4: Run test to verify it passes

```bash
npm test -- server.test.ts
```

Expected: PASS (3 tests)

### Step 5: Build package to verify TypeScript compilation

```bash
npm run build
```

Expected: Compiled successfully to `dist/`

### Step 6: Commit

```bash
git add packages/@cohesive/mcp/src/server.ts packages/@cohesive/mcp/src/__tests__/server.test.ts
git commit -m "feat(mcp): implement initializeMCP server initialization

- Initialize OpenAPIServer with auto-discovery from specsDirectory
- Store mcpServer and userContext in app.locals for middleware access
- Use default baseURL if not provided
- Add comprehensive unit tests with mocked OpenAPIServer
- Log initialization details to console

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Chat Endpoint Factory (Backend API)

**Goal:** Implement createChatEndpoint() that creates Express router proxying to Claude API with MCP tools.

**Files:**
- Create: `packages/@cohesive/mcp/src/chat-endpoint.ts`
- Create: `packages/@cohesive/mcp/src/__tests__/chat-endpoint.test.ts`

### Step 1: Write the failing test

Create: `packages/@cohesive/mcp/src/__tests__/chat-endpoint.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createChatEndpoint } from '../chat-endpoint';

// Mock Anthropic SDK
const mockMessagesCreate = vi.fn();
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn(() => ({
    messages: {
      create: mockMessagesCreate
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
      getTools: vi.fn(() => [{ name: 'test_tool', description: 'Test' }]),
      executeTool: vi.fn(() => Promise.resolve({ data: { success: true } }))
    };

    app.use('/chat', createChatEndpoint());

    // Reset mock
    mockMessagesCreate.mockClear();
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
    mockMessagesCreate.mockResolvedValueOnce({
      content: [{ type: 'text', text: 'Hello! How can I help?' }]
    });

    const response = await request(app)
      .post('/chat')
      .send({
        message: 'Hello',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message');
    expect(response.body.message.role).toBe('assistant');
    expect(response.body.message.content).toBe('Hello! How can I help?');
  });

  it('should use hardcoded user context if not provided', async () => {
    mockMessagesCreate.mockResolvedValueOnce({
      content: [{ type: 'text', text: 'Response' }]
    });

    await request(app)
      .post('/chat')
      .send({ message: 'test', history: [] });

    // Verify hardcoded context was used (indirectly through no errors)
    expect(mockMessagesCreate).toHaveBeenCalled();
  });

  it('should handle tool use in Claude response', async () => {
    // First response with tool use
    mockMessagesCreate
      .mockResolvedValueOnce({
        content: [{
          type: 'tool_use',
          id: 'tool-1',
          name: 'test_tool',
          input: { param: 'value' }
        }]
      })
      // Second response with final text
      .mockResolvedValueOnce({
        content: [{ type: 'text', text: 'Tool executed successfully' }]
      });

    const response = await request(app)
      .post('/chat')
      .send({
        message: 'Execute test tool',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toBe('Tool executed successfully');
    expect(app.locals.mcpServer.executeTool).toHaveBeenCalledWith(
      'test_tool',
      { param: 'value' },
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-User-ID': expect.any(String),
          'X-Tenant-ID': expect.any(String)
        })
      })
    );
  });

  it('should handle tool execution errors gracefully', async () => {
    // Mock tool execution failure
    app.locals.mcpServer.executeTool.mockRejectedValueOnce(
      new Error('Tool failed')
    );

    mockMessagesCreate
      .mockResolvedValueOnce({
        content: [{
          type: 'tool_use',
          id: 'tool-1',
          name: 'failing_tool',
          input: {}
        }]
      })
      .mockResolvedValueOnce({
        content: [{ type: 'text', text: 'I encountered an error with that tool' }]
      });

    const response = await request(app)
      .post('/chat')
      .send({
        message: 'Execute failing tool',
        history: []
      });

    expect(response.status).toBe(200);
    expect(mockMessagesCreate).toHaveBeenCalledTimes(2);
  });
});
```

### Step 2: Run test to verify it fails

```bash
npm test -- chat-endpoint.test.ts
```

Expected: FAIL - "Cannot find module '../chat-endpoint'"

### Step 3: Install supertest dependency

```bash
npm install --save-dev supertest @types/supertest
```

### Step 4: Write minimal implementation

Create: `packages/@cohesive/mcp/src/chat-endpoint.ts`

```typescript
import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import rateLimit from 'express-rate-limit';
import type { ChatRequest, ChatResponse } from './types';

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
 *
 * @returns Express router configured with POST /chat endpoint
 *
 * @example
 * ```typescript
 * app.use('/api/chat', createChatEndpoint());
 * ```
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
        { role: 'user' as const, content: message }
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
            { role: 'assistant' as const, content: response.content },
            { role: 'user' as const, content: toolResults as any }
          ]
        });
      }

      // Extract text response
      const textContent = finalResponse.content.find((b: any) => b.type === 'text');

      const chatResponse: ChatResponse = {
        message: {
          role: 'assistant',
          content: (textContent as any)?.text || 'I apologize, but I encountered an issue.'
        }
      };

      res.json(chatResponse);

    } catch (error: any) {
      console.error('[Chat] Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
```

### Step 5: Run test to verify it passes

```bash
npm test -- chat-endpoint.test.ts
```

Expected: PASS (5 tests)

### Step 6: Build to verify compilation

```bash
npm run build
```

Expected: Compiled successfully

### Step 7: Commit

```bash
git add packages/@cohesive/mcp/src/chat-endpoint.ts packages/@cohesive/mcp/src/__tests__/chat-endpoint.test.ts packages/@cohesive/mcp/package.json
git commit -m "feat(mcp): implement createChatEndpoint with Claude API integration

- Create Express router factory for /chat endpoint
- Proxy chat requests to Claude API with MCP tools
- Handle tool_use blocks by executing via mcpServer
- Pass tool results back to Claude for final response
- Inject user context headers (userId, tenantId) into tool calls
- Add rate limiting (10 req/min)
- Comprehensive error handling with fallback messages
- Add tests: MCP initialization check, tool execution, error handling

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Vue Chat Composable (Frontend State)

**Goal:** Implement useChat() composable for managing chat state and API communication.

**Files:**
- Create: `packages/@cohesive/mcp/src/vue/composables/useChat.ts`
- Create: `packages/@cohesive/mcp/src/vue/__tests__/useChat.test.ts`

### Step 1: Write the failing test

Create: `packages/@cohesive/mcp/src/vue/__tests__/useChat.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useChat } from '../composables/useChat';
import axios from 'axios';

vi.mock('axios');

describe('useChat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset module state
    vi.resetModules();
  });

  it('should initialize with empty messages and not loading', async () => {
    const { useChat } = await import('../composables/useChat');
    const { messages, isLoading } = useChat();

    expect(messages.value).toEqual([]);
    expect(isLoading.value).toBe(false);
  });

  it('should send message and add user + assistant messages', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Hello! How can I help?'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

    const { useChat } = await import('../composables/useChat');
    const { messages, sendMessage } = useChat();

    await sendMessage('Hello');

    expect(messages.value).toHaveLength(2);
    expect(messages.value[0].role).toBe('user');
    expect(messages.value[0].content).toBe('Hello');
    expect(messages.value[1].role).toBe('assistant');
    expect(messages.value[1].content).toBe('Hello! How can I help?');
  });

  it('should handle API errors gracefully', async () => {
    vi.mocked(axios.post).mockRejectedValueOnce(new Error('Network error'));

    const { useChat } = await import('../composables/useChat');
    const { messages, sendMessage } = useChat();

    await sendMessage('Hello');

    expect(messages.value).toHaveLength(2);
    expect(messages.value[1].role).toBe('assistant');
    expect(messages.value[1].content).toContain('error');
    expect(messages.value[1].content).toContain('Network error');
  });

  it('should set loading state during API call', async () => {
    let resolvePost: any;
    const postPromise = new Promise((resolve) => {
      resolvePost = resolve;
    });

    vi.mocked(axios.post).mockReturnValueOnce(postPromise as any);

    const { useChat } = await import('../composables/useChat');
    const { isLoading, sendMessage } = useChat();

    const sendPromise = sendMessage('Hello');

    // Should be loading immediately
    expect(isLoading.value).toBe(true);

    // Resolve the request
    resolvePost({
      data: { message: { role: 'assistant', content: 'Response' } }
    });

    await sendPromise;

    // Should not be loading after completion
    expect(isLoading.value).toBe(false);
  });

  it('should build conversation history correctly', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Response'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValue(mockResponse);

    const { useChat } = await import('../composables/useChat');
    const { sendMessage } = useChat();

    await sendMessage('First message');
    await sendMessage('Second message');

    // Check the second call had correct history
    const secondCall = vi.mocked(axios.post).mock.calls[1];
    expect(secondCall[1].history).toHaveLength(2);
    expect(secondCall[1].history[0].role).toBe('user');
    expect(secondCall[1].history[0].content).toBe('First message');
    expect(secondCall[1].history[1].role).toBe('assistant');
  });

  it('should clear messages', async () => {
    const mockResponse = {
      data: {
        message: {
          role: 'assistant',
          content: 'Response'
        }
      }
    };

    vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

    const { useChat } = await import('../composables/useChat');
    const { messages, sendMessage, clearMessages } = useChat();

    await sendMessage('Hello');
    expect(messages.value).toHaveLength(2);

    clearMessages();
    expect(messages.value).toHaveLength(0);
  });
});
```

### Step 2: Run test to verify it fails

```bash
npm test -- useChat.test.ts
```

Expected: FAIL - "Cannot find module '../composables/useChat'"

### Step 3: Configure Vitest for Vue

Update `packages/@cohesive/mcp/package.json` - add vitest config:

```json
{
  // ... existing fields ...
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "vitest"
  },
  // Add this section:
  "vitest": {
    "environment": "happy-dom"
  }
}
```

### Step 4: Write minimal implementation

Create: `packages/@cohesive/mcp/src/vue/composables/useChat.ts`

```typescript
import { ref, computed } from 'vue';
import axios from 'axios';

/**
 * Chat message interface
 */
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Module-level state (shared across all component instances)
const messages = ref<Message[]>([]);
const isLoading = ref(false);

/**
 * Composable for managing chat state and API communication.
 * Uses module-level state to persist conversation across component remounts.
 *
 * @returns Chat state and methods
 *
 * @example
 * ```vue
 * <script setup>
 * import { useChat } from '@cohesive/mcp/vue';
 *
 * const { messages, isLoading, sendMessage, clearMessages } = useChat();
 * </script>
 * ```
 */
export function useChat() {
  const sendMessage = async (content: string) => {
    // Add user message immediately
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    };
    messages.value.push(userMessage);

    isLoading.value = true;

    try {
      // Build history for API (exclude the message we just added)
      const history = messages.value
        .slice(0, -1)
        .map(msg => ({ role: msg.role, content: msg.content }));

      // Call chat endpoint
      const response = await axios.post('/api/chat', {
        message: content,
        history
      });

      // Add assistant response
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.data.message.content,
        timestamp: new Date()
      };
      messages.value.push(assistantMessage);

    } catch (error: any) {
      // Add error message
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

### Step 5: Run test to verify it passes

```bash
npm test -- useChat.test.ts
```

Expected: PASS (6 tests)

### Step 6: Commit

```bash
git add packages/@cohesive/mcp/src/vue/composables/useChat.ts packages/@cohesive/mcp/src/vue/__tests__/useChat.test.ts packages/@cohesive/mcp/package.json
git commit -m "feat(mcp): implement useChat composable for chat state management

- Module-level reactive state (messages, isLoading)
- sendMessage: POST to /api/chat with history, handle response/errors
- clearMessages: reset conversation
- Add user message immediately, await assistant response
- Build conversation history excluding current message
- Comprehensive error handling with user-friendly messages
- Tests: initialization, message sending, errors, loading state, history

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Vue Chat Widget Component

**Goal:** Implement ChatWidget.vue component with floating button and expandable chat panel.

**Files:**
- Create: `packages/@cohesive/mcp/src/vue/components/ChatWidget.vue`
- Create: `packages/@cohesive/mcp/src/vue/index.ts`
- Create: `packages/@cohesive/mcp/src/vue/__tests__/ChatWidget.test.ts`

### Step 1: Write the failing test

Create: `packages/@cohesive/mcp/src/vue/__tests__/ChatWidget.test.ts`

```typescript
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ChatWidget from '../components/ChatWidget.vue';

// Mock useChat composable
vi.mock('../composables/useChat', () => ({
  useChat: () => ({
    messages: { value: [] },
    isLoading: { value: false },
    sendMessage: vi.fn(),
    clearMessages: vi.fn()
  })
}));

describe('ChatWidget', () => {
  it('should render chat toggle button', () => {
    const wrapper = mount(ChatWidget);
    expect(wrapper.find('.chat-toggle').exists()).toBe(true);
  });

  it('should not show chat panel initially', () => {
    const wrapper = mount(ChatWidget);
    expect(wrapper.find('.chat-panel').exists()).toBe(false);
  });

  it('should expand chat panel when toggle clicked', async () => {
    const wrapper = mount(ChatWidget);

    expect(wrapper.find('.chat-panel').exists()).toBe(false);

    await wrapper.find('.chat-toggle').trigger('click');

    expect(wrapper.find('.chat-panel').exists()).toBe(true);
  });

  it('should collapse chat panel when close button clicked', async () => {
    const wrapper = mount(ChatWidget);

    // Expand
    await wrapper.find('.chat-toggle').trigger('click');
    expect(wrapper.find('.chat-panel').exists()).toBe(true);

    // Collapse
    await wrapper.find('.chat-header button').trigger('click');
    expect(wrapper.find('.chat-panel').exists()).toBe(false);
  });

  it('should disable send button when input is empty', async () => {
    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    const sendButton = wrapper.find('.chat-input button');
    expect(sendButton.attributes('disabled')).toBeDefined();
  });

  it('should enable send button when input has text', async () => {
    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    const input = wrapper.find('.chat-input input');
    await input.setValue('Hello');

    const sendButton = wrapper.find('.chat-input button');
    expect(sendButton.attributes('disabled')).toBeUndefined();
  });

  it('should display loading indicator when loading', async () => {
    const { useChat } = await import('../composables/useChat');
    vi.mocked(useChat).mockReturnValueOnce({
      messages: { value: [] },
      isLoading: { value: true },
      sendMessage: vi.fn(),
      clearMessages: vi.fn()
    });

    const wrapper = mount(ChatWidget);
    await wrapper.find('.chat-toggle').trigger('click');

    expect(wrapper.find('.loading').exists()).toBe(true);
    expect(wrapper.text()).toContain('Thinking...');
  });
});
```

### Step 2: Run test to verify it fails

```bash
npm test -- ChatWidget.test.ts
```

Expected: FAIL - "Cannot find module '../components/ChatWidget.vue'"

### Step 3: Write minimal implementation

Create: `packages/@cohesive/mcp/src/vue/components/ChatWidget.vue`

```vue
<template>
  <div class="chat-widget" :class="{ expanded: isExpanded }">
    <!-- Floating chat button -->
    <button
      @click="toggleChat"
      class="chat-toggle"
      aria-label="Toggle AI Assistant"
    >
      <i class="pi pi-comments" />
    </button>

    <!-- Expandable chat panel -->
    <div v-if="isExpanded" class="chat-panel card">
      <div class="chat-header card-header">
        <h3 class="text-lg font-semibold">AI Assistant</h3>
        <button @click="toggleChat" aria-label="Close chat">
          <i class="pi pi-times" />
        </button>
      </div>

      <div class="chat-messages card-content" ref="messagesContainer">
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="['message', msg.role]"
        >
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

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-gray-200);
}

.chat-header button {
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--spacing-sm);
  color: var(--color-gray-600);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.message {
  display: flex;
  flex-direction: column;
  max-width: 80%;
}

.message.user {
  align-self: flex-end;
}

.message.user .message-content {
  background: var(--color-primary);
  color: white;
}

.message.assistant {
  align-self: flex-start;
}

.message.assistant .message-content {
  background: var(--color-gray-100);
  color: var(--color-gray-900);
}

.message-content {
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 12px;
  word-wrap: break-word;
}

.message-time {
  font-size: var(--text-xs);
  color: var(--color-gray-500);
  margin-top: var(--spacing-xs);
  padding: 0 var(--spacing-sm);
}

.chat-input {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-top: 1px solid var(--color-gray-200);
}

.chat-input input {
  flex: 1;
}

.chat-input button {
  padding: var(--spacing-sm) var(--spacing-md);
}
</style>
```

### Step 4: Create Vue exports barrel

Create: `packages/@cohesive/mcp/src/vue/index.ts`

```typescript
export { default as ChatWidget } from './components/ChatWidget.vue';
export { useChat } from './composables/useChat';
export type { Message } from './composables/useChat';
```

### Step 5: Run test to verify it passes

```bash
npm test -- ChatWidget.test.ts
```

Expected: PASS (7 tests)

### Step 6: Build package to verify Vue compilation

```bash
npm run build
```

Expected: Compiled successfully with Vue components

### Step 7: Commit

```bash
git add packages/@cohesive/mcp/src/vue/
git commit -m "feat(mcp): implement ChatWidget Vue component

- Floating chat button (bottom-right, fixed position)
- Expandable chat panel with header, messages area, input
- Display user/assistant messages with timestamps
- Loading indicator with spinner during API calls
- Disable input and send button while loading
- Auto-scroll to bottom on new messages
- Uses @cohesive/ui design tokens for styling
- Export ChatWidget and useChat from './vue' entry point
- Comprehensive component tests

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Package Documentation & Build Verification

**Goal:** Add README and verify package builds correctly with all exports working.

**Files:**
- Create: `packages/@cohesive/mcp/README.md`
- Verify: Package builds and exports work

### Step 1: Create comprehensive README

Create: `packages/@cohesive/mcp/README.md`

```markdown
# @cohesive/mcp

Conversational AI integration for Cohesive governance applications using Claude + OpenAPI MCP Server.

## Overview

This package enables end users to interact with generated governance applications through natural language conversations powered by Claude. Users can perform CRUD operations, query data, and execute workflows using conversational AI instead of (or in addition to) the generated Vue UI.

## Installation

```bash
npm install @cohesive/mcp
```

## Backend Integration

### Initialize MCP Server

In your Express application startup (e.g., `runtime/server.ts`):

```typescript
import express from 'express';
import path from 'path';
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';

const app = express();

// Initialize MCP integration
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

app.listen(3000);
```

### Configuration

**MCPOptions:**
- `openapiDir` (required): Directory containing OpenAPI YAML spec files
- `baseURL` (optional): Base URL for API calls (default: `http://localhost:3000/api/v1`)
- `userContext` (optional): Function returning user context for API calls

## Frontend Integration

### Add Chat Widget to Vue Application

In your main layout (e.g., `layouts/MainLayout.vue`):

```vue
<script setup lang="ts">
import { ChatWidget } from '@cohesive/mcp/vue';
</script>

<template>
  <div class="app-layout">
    <Sidebar />
    <main>
      <router-view />
    </main>
    <ChatWidget />
  </div>
</template>
```

### Using the Chat Composable Directly

For custom chat implementations:

```vue
<script setup lang="ts">
import { useChat } from '@cohesive/mcp/vue';

const { messages, isLoading, sendMessage, clearMessages } = useChat();

async function handleSend() {
  await sendMessage('Create an incident with title "Test" and severity critical');
}
</script>
```

## Environment Variables

**Required:**
- `ANTHROPIC_API_KEY` - Your Anthropic API key for Claude

**Optional:**
- `API_BASE_URL` - Base URL for API calls (default: `http://localhost:3000/api/v1`)

## Architecture

- **Backend:** Express middleware + OpenAPI MCP Server integration
- **Frontend:** Vue 3 Composition API components + composables
- **AI:** Claude Sonnet 4.5 with tool use enabled
- **Pattern:** Shared package following @cohesive/db monorepo structure

## Features

- **Conversational CRUD:** Create, read, update, delete entities via natural language
- **OpenAPI Discovery:** Auto-discovers API operations from OpenAPI specs
- **Tool Execution:** Claude calls API endpoints as tools via MCP server
- **Error Handling:** User-friendly error messages and graceful degradation
- **Rate Limiting:** 10 requests per minute per IP
- **Design System:** Uses @cohesive/ui design tokens for consistent styling

## Development

```bash
# Install dependencies
npm install

# Build package
npm run build

# Run tests
npm test

# Watch mode
npm run dev
```

## Testing

Run tests with Vitest:

```bash
npm test
```

Tests cover:
- MCP server initialization
- Chat endpoint request/response handling
- Tool execution and error scenarios
- Vue component rendering and interactions
- Composable state management

## License

MIT
```

### Step 2: Build package

```bash
cd packages/@cohesive/mcp
npm run build
```

Expected: Compiled successfully to `dist/`

### Step 3: Verify exports structure

```bash
ls -R dist/
```

Expected output showing:
```
dist/
  index.js
  index.d.ts
  server.js
  server.d.ts
  chat-endpoint.js
  chat-endpoint.d.ts
  types.js
  types.d.ts
  vue/
    index.js
    index.d.ts
    components/
      ChatWidget.vue.js
      ChatWidget.vue.d.ts
    composables/
      useChat.js
      useChat.d.ts
```

### Step 4: Run all tests

```bash
npm test
```

Expected: All tests pass

### Step 5: Commit

```bash
git add packages/@cohesive/mcp/README.md
git commit -m "docs(mcp): add comprehensive package documentation

- Installation instructions
- Backend integration example (initializeMCP + createChatEndpoint)
- Frontend integration example (ChatWidget component)
- Configuration options (MCPOptions)
- Environment variables
- Architecture overview
- Development and testing instructions

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Root Workspace Integration

**Goal:** Ensure @cohesive/mcp is properly registered in root workspace and can be installed by apps.

**Files:**
- Verify: `package.json` (root) includes workspace
- Modify: Add build script for MCP package

### Step 1: Check root package.json workspace configuration

```bash
cat package.json | grep -A 5 "workspaces"
```

Expected: `"packages/@cohesive/*"` is listed

### Step 2: Run workspace install from root

```bash
cd /Users/jasonsoares/dev/prototype
npm install
```

Expected: All workspace packages linked successfully

### Step 3: Verify workspace linking

```bash
npm list @cohesive/mcp
```

Expected: Shows `@cohesive/mcp@1.0.0` linked

### Step 4: Add MCP to build:packages script if needed

Check current build script:

```bash
grep "build:packages" package.json
```

If it exists and uses `npm run build --workspaces`, MCP will be included automatically.

### Step 5: Build all packages to verify

```bash
npm run build:packages
```

Expected: All packages including @cohesive/mcp build successfully

### Step 6: Commit if changes made

```bash
git add package.json
git commit -m "chore: integrate @cohesive/mcp into root workspace

- Verified workspace linking
- Included in build:packages script
- All shared packages build successfully

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Bootstrap Integration - Update init-app Script

**Goal:** Modify bootstrap script to add MCP dependency and update server.ts when initializing new apps.

**Files:**
- Read: `scripts/init-app.ts` (understand current structure)
- Modify: `scripts/init-app.ts` (add MCP integration logic)

### Step 1: Read existing init-app script

```bash
cat scripts/init-app.ts | head -100
```

Study the structure to understand how it works.

### Step 2: Add helper function to inject MCP into package.json

Add this function to `scripts/init-app.ts` (after imports, before main):

```typescript
/**
 * Add @cohesive/mcp dependency to app package.json
 */
async function addMCPDependency(appName: string): Promise<void> {
  const packageJsonPath = join('apps', appName, 'package.json');
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf-8'));

  packageJson.dependencies = {
    ...packageJson.dependencies,
    '@cohesive/mcp': 'workspace:*'
  };

  await writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));
  console.log('  ✓ Added @cohesive/mcp dependency');
}
```

### Step 3: Add helper function to update server.ts

Add this function to `scripts/init-app.ts`:

```typescript
/**
 * Update server.ts to initialize MCP integration
 */
async function updateServerFile(appName: string): Promise<void> {
  const serverPath = join('apps', appName, 'runtime', 'server.ts');
  let content = await readFile(serverPath, 'utf-8');

  // Add import at top (after existing imports)
  const importStatement = `import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';\n`;

  // Insert after first import block
  const firstImportEnd = content.indexOf('\n\n');
  if (firstImportEnd !== -1) {
    content = content.slice(0, firstImportEnd + 1) + importStatement + content.slice(firstImportEnd + 1);
  } else {
    content = importStatement + content;
  }

  // Add MCP initialization (before app.listen)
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

  // Find app.listen and insert before it
  const listenIndex = content.indexOf('app.listen(');
  if (listenIndex !== -1) {
    content = content.slice(0, listenIndex) + mcpInit + content.slice(listenIndex);
  }

  await writeFile(serverPath, content);
  console.log('  ✓ Updated server.ts with MCP integration');
}
```

### Step 4: Add helper function to update MainLayout.vue

Add this function to `scripts/init-app.ts`:

```typescript
/**
 * Update MainLayout.vue to include ChatWidget
 */
async function updateMainLayout(appName: string): Promise<void> {
  const layoutPath = join('apps', appName, 'generated', 'web', 'layouts', 'MainLayout.vue');

  // Check if file exists
  try {
    await access(layoutPath);
  } catch {
    console.log('  ⚠ MainLayout.vue not found, skipping ChatWidget integration');
    return;
  }

  let content = await readFile(layoutPath, 'utf-8');

  // Add import in <script setup>
  const importStatement = `import { ChatWidget } from '@cohesive/mcp/vue';\n`;

  const scriptSetupMatch = content.match(/<script setup( lang="ts")?>/);
  if (scriptSetupMatch) {
    const insertPos = scriptSetupMatch.index! + scriptSetupMatch[0].length;
    content = content.slice(0, insertPos) + '\n' + importStatement + content.slice(insertPos);
  }

  // Add component before closing </template>
  content = content.replace(
    /<\/template>/,
    '  <ChatWidget />\n</template>'
  );

  await writeFile(layoutPath, content);
  console.log('  ✓ Updated MainLayout.vue with ChatWidget');
}
```

### Step 5: Integrate into main initialization flow

Find the main initialization function in `scripts/init-app.ts` and add MCP integration after package generation but before completion:

```typescript
// After app generation/bootstrap completes, add:

if (!options.noMcp) {
  console.log('\nIntegrating MCP (conversational AI)...');
  await addMCPDependency(appName);
  await updateServerFile(appName);
  await updateMainLayout(appName);
}
```

### Step 6: Test the script (dry run - check logic only, don't execute)

Review the changes to ensure:
- Functions are added correctly
- Integration point is appropriate
- Error handling is present

### Step 7: Commit

```bash
git add scripts/init-app.ts
git commit -m "feat(bootstrap): integrate MCP into app initialization

- Add addMCPDependency: inject @cohesive/mcp into package.json
- Add updateServerFile: import and initialize MCP in server.ts
- Add updateMainLayout: add ChatWidget to MainLayout.vue
- Integrate into main init flow with --no-mcp opt-out flag
- Gracefully handle missing MainLayout.vue

Apps now get conversational AI by default.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Integration Test with emergency-mgmt App

**Goal:** Manually test MCP integration with existing emergency-mgmt app.

**Files:**
- Modify: `apps/emergency-mgmt/package.json` (add dependency)
- Modify: `apps/emergency-mgmt/runtime/server.ts` (add MCP)
- Modify: `apps/emergency-mgmt/generated/web/layouts/MainLayout.vue` (add widget)
- Create: `apps/emergency-mgmt/.env` (add API key)

### Step 1: Add @cohesive/mcp dependency to emergency-mgmt

Edit `apps/emergency-mgmt/package.json`:

```json
{
  "dependencies": {
    "@cohesive/mcp": "workspace:*",
    // ... existing dependencies
  }
}
```

### Step 2: Install dependencies

```bash
cd apps/emergency-mgmt
npm install
```

Expected: @cohesive/mcp linked successfully

### Step 3: Update server.ts

Add to `apps/emergency-mgmt/runtime/server.ts`:

```typescript
// Add import at top
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';

// Add before app.listen()
initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
  userContext: () => ({
    userId: 'prototype-user-123',
    tenantId: 'tenant-1'
  })
});

app.use('/api/chat', createChatEndpoint());
```

### Step 4: Update MainLayout.vue

Add to `apps/emergency-mgmt/generated/web/layouts/MainLayout.vue`:

```vue
<script setup lang="ts">
import { ChatWidget } from '@cohesive/mcp/vue';
// ... existing imports
</script>

<template>
  <div class="app-layout">
    <!-- existing layout -->
    <ChatWidget />
  </div>
</template>
```

### Step 5: Add ANTHROPIC_API_KEY to .env

Create or edit `apps/emergency-mgmt/.env`:

```
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
```

### Step 6: Build the app

```bash
npm run build
```

Expected: Builds successfully with MCP integration

### Step 7: Start dev server

```bash
npm run dev
```

Expected: Server starts, MCP logs show initialization

### Step 8: Manual verification checklist

Open browser to `http://localhost:5173`:

- [ ] Chat button appears in bottom-right corner
- [ ] Click button, chat panel expands
- [ ] Type "Hello" and press Enter
- [ ] Claude responds conversationally
- [ ] Type "Show me all incidents"
- [ ] Claude calls GET /api/v1/incidents
- [ ] Claude displays results

### Step 9: Stop server and commit

```bash
# Stop server (Ctrl+C)
git add apps/emergency-mgmt/
git commit -m "feat(emergency-mgmt): integrate MCP conversational AI

- Add @cohesive/mcp dependency
- Initialize MCP server in runtime/server.ts
- Add ChatWidget to MainLayout.vue
- Configure with hardcoded prototype user context
- Verified: chat widget renders and responds

Manual testing confirms:
- Chat UI appears and expands correctly
- Claude responds to conversational queries
- API tool calls work via MCP server

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: End-to-End Integration Test

**Goal:** Write integration test that verifies full chat flow from frontend to API.

**Files:**
- Create: `apps/emergency-mgmt/tests/integration/mcp-chat.test.ts`

### Step 1: Write integration test

Create: `apps/emergency-mgmt/tests/integration/mcp-chat.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../runtime/server';
import { pool } from '@cohesive/db';

describe('MCP Chat Integration', () => {
  beforeAll(async () => {
    // Setup test database
    await pool.query('BEGIN');
  });

  afterAll(async () => {
    await pool.query('ROLLBACK');
    await pool.end();
  });

  it('should respond to chat message', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Hello',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message');
    expect(response.body.message.role).toBe('assistant');
    expect(response.body.message.content).toBeTruthy();
  });

  it('should create incident via chat', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with title "MCP Test Fire" and severity critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('created');

    // Verify incident was actually created
    const result = await pool.query(
      'SELECT * FROM incidents WHERE title = $1',
      ['MCP Test Fire']
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].severity).toBe('critical');
  });

  it('should query incidents via chat', async () => {
    // Create test incident
    await pool.query(
      `INSERT INTO incidents (id, title, severity, tenant_id, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        crypto.randomUUID(),
        'MCP Query Test',
        'low',
        'tenant-1',
        'prototype-user-123',
        'prototype-user-123'
      ]
    );

    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Show me all incidents',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toContain('MCP Query Test');
  });

  it('should handle validation errors gracefully', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        message: 'Create an incident with severity super-critical',
        history: []
      });

    expect(response.status).toBe(200);
    expect(response.body.message.content).toMatch(/severity must be one of|low|medium|critical/i);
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
        message: 'What severity did I use?',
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

### Step 2: Run integration test

```bash
cd apps/emergency-mgmt
npm test -- mcp-chat.test.ts
```

Expected: PASS (5 tests) - if ANTHROPIC_API_KEY is set and API is accessible

Note: Tests may fail if API key is not set or network is unavailable. This is expected.

### Step 3: Commit

```bash
git add apps/emergency-mgmt/tests/integration/mcp-chat.test.ts
git commit -m "test(emergency-mgmt): add MCP chat integration tests

- Test basic chat response
- Test incident creation via conversational command
- Test incident querying via natural language
- Test validation error handling (invalid severity)
- Test conversation context maintenance

Verifies end-to-end flow:
- Frontend chat request → Express endpoint
- Claude API call with MCP tools
- Tool execution → API routes
- Database persistence
- Response back to user

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Documentation Updates

**Goal:** Update main CLAUDE.md and design doc to reflect implementation completion.

**Files:**
- Modify: `CLAUDE.md` (add MCP integration section)
- Modify: `docs/plans/2026-02-06-openapi-mcp-integration-design.md` (mark as implemented)

### Step 1: Add MCP section to CLAUDE.md

Add this section to `CLAUDE.md` after the Design System section:

```markdown
---

## MCP Integration (@cohesive/mcp)

The platform includes conversational AI integration via the `@cohesive/mcp` shared package, enabling end users to interact with governance applications using natural language powered by Claude.

### Architecture

```
packages/@cohesive/mcp/              # Shared package
├── src/
│   ├── server.ts                   # initializeMCP()
│   ├── chat-endpoint.ts            # createChatEndpoint()
│   ├── types.ts                    # TypeScript interfaces
│   └── vue/
│       ├── components/ChatWidget.vue  # Chat UI component
│       └── composables/useChat.ts     # Chat state management
└── dist/                           # Built artifacts

apps/{app}/
├── runtime/
│   └── server.ts               # Imports: initializeMCP, createChatEndpoint
├── generated/web/layouts/
│   └── MainLayout.vue          # Imports: ChatWidget
└── package.json                # Dependency: "@cohesive/mcp": "workspace:*"
```

### Usage

**Backend (runtime/server.ts):**
```typescript
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';

initializeMCP(app, {
  openapiDir: path.join(__dirname, '../generated/api/openapi'),
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
  userContext: () => ({ userId: 'prototype-user-123', tenantId: 'tenant-1' })
});

app.use('/api/chat', createChatEndpoint());
```

**Frontend (MainLayout.vue):**
```vue
<script setup>
import { ChatWidget } from '@cohesive/mcp/vue';
</script>

<template>
  <div class="app-layout">
    <!-- existing layout -->
    <ChatWidget />
  </div>
</template>
```

### Environment Variables

- `ANTHROPIC_API_KEY` (required) - Your Anthropic API key for Claude

### Features

- **Conversational CRUD:** Create, read, update, delete entities via natural language
- **OpenAPI Discovery:** Auto-discovers API operations from OpenAPI specs
- **Tool Execution:** Claude calls API endpoints as MCP tools
- **Error Handling:** User-friendly error messages
- **Rate Limiting:** 10 requests/minute per IP
- **Design System:** Uses @cohesive/ui tokens

### Example Interactions

- "Create an incident with title 'Fire at Building 5' and severity critical"
- "Show me all critical incidents assigned to me"
- "Update incident-123 to set severity to low"
- "What's the status of incident-456?"

### Documentation

For complete API reference and usage examples:
`/packages/@cohesive/mcp/README.md`
```

### Step 2: Update design document status

Edit `docs/plans/2026-02-06-openapi-mcp-integration-design.md`:

Change header from:
```markdown
**Status:** Design
```

To:
```markdown
**Status:** Implemented ✅
**Implementation Date:** 2026-02-06
```

Add implementation notes section at the end:

```markdown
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
- Integration tests: `apps/emergency-mgmt/tests/integration/mcp-chat.test.ts`

**Verified In:** emergency-mgmt app

**Next Steps:**
- Add authentication pass-through when auth layer is implemented
- Add streaming responses for better UX
- Consider voice input/output for emergency scenarios
- Monitor API costs and implement quotas if needed
```

### Step 3: Commit documentation updates

```bash
git add CLAUDE.md docs/plans/2026-02-06-openapi-mcp-integration-design.md
git commit -m "docs: update documentation for MCP implementation

- Add MCP Integration section to CLAUDE.md with architecture overview
- Include usage examples for backend and frontend integration
- Document environment variables and features
- Mark design document as Implemented ✅
- Add implementation notes with file locations and test coverage

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Final Verification & Cleanup

### Verification Checklist

**Package Health:**
- [ ] `packages/@cohesive/mcp/dist/` contains compiled artifacts
- [ ] All tests pass: `cd packages/@cohesive/mcp && npm test`
- [ ] Package builds: `npm run build`
- [ ] Exports work: `node -e "require('@cohesive/mcp')"`

**Workspace Integration:**
- [ ] Root `npm install` succeeds
- [ ] `npm list @cohesive/mcp` shows workspace link
- [ ] `npm run build:packages` includes MCP

**App Integration:**
- [ ] emergency-mgmt has @cohesive/mcp dependency
- [ ] server.ts includes MCP initialization
- [ ] MainLayout.vue includes ChatWidget
- [ ] Chat button renders in browser
- [ ] Chat responds to messages

**Documentation:**
- [ ] `packages/@cohesive/mcp/README.md` exists and is comprehensive
- [ ] `CLAUDE.md` includes MCP section
- [ ] Design document marked as Implemented

### Final Commit

```bash
git add .
git commit -m "feat: complete @cohesive/mcp implementation

Summary:
- Shared package with backend (initializeMCP, createChatEndpoint) and Vue (ChatWidget, useChat) exports
- OpenAPI MCP Server integration for tool discovery and execution
- Claude Sonnet 4.5 API integration with conversation management
- Rate limiting, error handling, user context injection
- Vue 3 chat widget with @cohesive/ui design tokens
- Bootstrap integration in init-app script
- Comprehensive unit and integration tests
- Full documentation (README, CLAUDE.md updates)

Verified:
- All package tests pass
- emergency-mgmt app integration successful
- Chat widget renders and responds correctly
- API tool calls execute via MCP server

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Success Criteria

✅ **Package Implementation:**
- @cohesive/mcp package builds successfully
- Backend exports (initializeMCP, createChatEndpoint) work
- Vue exports (ChatWidget, useChat) work
- All tests pass (unit + integration)

✅ **Integration:**
- Apps can add @cohesive/mcp with workspace link
- init-app script adds MCP automatically
- emergency-mgmt app demonstrates working integration

✅ **Functionality:**
- Chat widget renders in browser
- Users can send conversational messages
- Claude responds with tool execution
- CRUD operations work via natural language
- Validation errors are user-friendly

✅ **Documentation:**
- Comprehensive README in package
- CLAUDE.md includes MCP section
- Design document marked as implemented

---

## Timeline

**Total Estimated Time: 4-7 days**

- Task 1-2 (Backend Core): 1 day
- Task 3-4 (API + Composable): 1 day
- Task 5-6 (Vue Component + Docs): 1 day
- Task 7-8 (Workspace + Bootstrap): 1 day
- Task 9-11 (Integration Tests + Docs): 1-3 days (depends on API access and testing thoroughness)

---

**End of Implementation Plan**
