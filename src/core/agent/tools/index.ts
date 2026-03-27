/**
 * Agent Tools
 *
 * Registry of all tools available to the AI agent.
 */

export * from './types.js';
export * from './recordTools.js';
export * from './explainTools.js';
export * from './pipelineTools.js';

import { ToolDefinition } from './types.js';
import { recordTools } from './recordTools.js';
import { explainTools } from './explainTools.js';
import { pipelineTools } from './pipelineTools.js';

/**
 * All tools available to the AI agent.
 */
export const ALL_TOOLS: ToolDefinition[] = [...recordTools, ...explainTools, ...pipelineTools];

/**
 * Get a tool definition by name.
 */
export function getToolByName(name: string): ToolDefinition | undefined {
  return ALL_TOOLS.find((t) => t.name === name);
}

/**
 * Get tool names grouped by category.
 */
export function getToolCategories(): Record<string, string[]> {
  return {
    records: recordTools.map((t) => t.name),
    explainability: explainTools.map((t) => t.name),
  };
}
