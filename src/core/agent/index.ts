/**
 * Agent Module
 *
 * AI agent for platform administration.
 */

export { AgentService } from './AgentService.js';
export type {
  ConversationMessage,
  AgentResponse,
  AgentServiceConfig,
} from './AgentService.js';

export { CohesiveToolExecutor } from './executor/index.js';
export type { ToolExecutor } from './executor/index.js';

export { ContextBuilder } from './context/index.js';
export type {
  AgentSystemContext,
  EntitySummary,
  CapabilitySummary,
  ActivitySummary,
} from './context/index.js';

export {
  ALL_TOOLS,
  getToolByName,
  getToolCategories,
} from './tools/index.js';
export type {
  ToolDefinition,
  ToolResult,
  ToolCall,
  ToolCallResult,
} from './tools/index.js';
