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
