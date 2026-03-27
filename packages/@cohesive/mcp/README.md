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
await initializeMCP(app, {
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
    <div class="chat-widget-container">
      <ChatWidget />
    </div>
  </div>
</template>

<style scoped>
.chat-widget-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

/* Tablet and smaller */
@media (max-width: 768px) {
  .chat-widget-container {
    bottom: 16px;
    right: 16px;
  }
}

/* Mobile */
@media (max-width: 480px) {
  .chat-widget-container {
    bottom: 12px;
    right: 12px;
  }
}
</style>
```

**Note:** The UI generator automatically creates this structure for all generated applications. This is the standard placement pattern for chat widgets across the platform - bottom-right corner with responsive margins.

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

- **Backend:** Express middleware + custom OpenAPI-to-MCP converter
- **Frontend:** Vue 3 Composition API components + composables
- **AI:** Claude Sonnet 4.5 with tool use enabled
- **Pattern:** Shared package following @cohesive/db monorepo structure

## Features

- **Conversational CRUD:** Create, read, update, delete entities via natural language
- **OpenAPI Discovery:** Auto-discovers API operations from OpenAPI specs
- **Tool Execution:** Claude calls API endpoints as tools via custom MCP server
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
- MCP server initialization with OpenAPI spec parsing
- Chat endpoint request/response handling
- Tool execution and error scenarios
- Vue component rendering and interactions
- Composable state management

## Implementation Details

### Custom OpenAPI-to-MCP Converter

This package includes a custom `OpenAPIMCPConverter` class that:
- Parses OpenAPI YAML specs using js-yaml
- Converts operations (GET, POST, PUT, PATCH, DELETE) to MCP tool definitions
- Handles path parameters, query parameters, and request bodies
- Executes tools via HTTP requests with axios
- No external MCP packages required

### Chat Endpoint Flow

1. User sends message via ChatWidget
2. `useChat` composable POSTs to `/api/chat` with message + history
3. `createChatEndpoint` proxies to Claude API with MCP tools
4. Claude returns response (may include tool_use blocks)
5. Server executes tools via `OpenAPIMCPConverter.executeTool()`
6. Tool results sent back to Claude for final response
7. Final text response returned to frontend

## License

MIT
