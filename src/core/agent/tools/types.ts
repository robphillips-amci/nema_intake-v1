/**
 * Agent Tool Types
 *
 * Claude-compatible tool definitions for Cohesive operations.
 */

/**
 * Claude tool definition format.
 */
export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required: string[];
  };
}

/**
 * JSON Schema property definition.
 */
export interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  enum?: string[];
  items?: PropertySchema;
  properties?: Record<string, PropertySchema>;
  required?: string[];
}

/**
 * Result from executing a tool.
 */
export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  trace?: unknown;
}

/**
 * Tool call from Claude.
 */
export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/**
 * Result of a tool call execution.
 */
export interface ToolCallResult {
  toolCallId: string;
  result: ToolResult;
}
