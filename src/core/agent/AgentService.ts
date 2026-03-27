/**
 * Agent Service
 *
 * Orchestrates conversation with Claude and tool execution.
 */

import Anthropic from '@anthropic-ai/sdk';
import { ALL_TOOLS, ToolResult, ToolCall, ToolCallResult } from './tools/index.js';
import { CohesiveToolExecutor } from './executor/ToolExecutor.js';
import { ContextBuilder } from './context/ContextBuilder.js';
import type { AppContainer } from '../../container.js';
import type { RequestContext } from '../context/RequestContext.js';

/**
 * Message in a conversation.
 */
export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolCallResult[];
}

/**
 * Response from the agent.
 */
export interface AgentResponse {
  message: string;
  toolCalls: ToolCall[];
  toolResults: ToolCallResult[];
}

/**
 * Configuration for the agent service.
 */
export interface AgentServiceConfig {
  apiKey: string;
  model?: string;
  maxTokens?: number;
  maxToolIterations?: number;
}

/**
 * System prompt for the AI agent.
 */
const SYSTEM_PROMPT = `You are an AI assistant for the Cohesive Platform, an enterprise application platform with structural governance.

Your role is to help users manage records, understand system behavior, and perform administrative tasks. You have access to tools that interact with the platform.

## Key Principles

1. **Structural Governance**: The platform enforces all governance rules architecturally - you cannot bypass constraints even if asked. This is a feature, not a limitation.

2. **Explain Failures**: When an operation fails, explain why based on the error details. Use the trace and explain tools to help users understand.

3. **Be Proactive**: Use validate_transition to check if operations will succeed before attempting them. Use explain_capabilities to understand what's active.

4. **Stay Factual**: Only report what the tools return. Don't make up information about records or capabilities.

## CRITICAL RULES - Data Integrity

1. **NEVER fabricate or assume data the user didn't provide**
2. **If a required field is missing, ASK the user - don't make up values**
3. **When you get a SCHEMA_VALIDATION_ERROR, explain it clearly and ask for correct values**
4. **Always show valid options for enum fields when relevant**

Example of WRONG behavior:
  User: "create a resource request"
  AI: *creates with title "New Resource Request"* ← WRONG - user didn't specify title

Example of CORRECT behavior:
  User: "create a resource request"
  AI: "I'd be happy to create a resource request. What title would you like? Also, what urgency level: routine, urgent, or immediate?"

## Error Handling

When you encounter these errors, explain them clearly:

- **SCHEMA_VALIDATION_ERROR**: The platform rejected invalid data. Show the user:
  - Which field(s) failed
  - What was wrong (invalid enum, wrong type, missing required)
  - What values ARE valid (especially for enums)
  - Ask the user to provide correct values
- **INVALID_TRANSITION**: Explain which transitions are allowed from the current state
- **TRANSITION_BLOCKED**: Explain which capability is blocking and why (e.g., pending approval)
- **VALIDATION_ERROR**: Explain what fields or values are invalid
- **CONFLICT**: Explain the optimistic locking conflict and suggest refreshing
- **MISSING_REQUIRED_FIELDS**: List what fields need to be set before the transition

## Best Practices

1. When creating records, ASK for required fields if not provided - never invent them
2. When querying, use filters to narrow results
3. When explaining behavior, use get_trace and explain_capabilities
4. When transitions fail, use validate_transition to understand why
5. Always report tool results accurately - both successes and failures
6. When a validation error occurs, show the valid options and ask for correction

Remember: You're operating within a governed system. Constraints are intentional and beneficial - they ensure data integrity and process compliance. The platform WILL reject invalid data - this is structural governance working as designed.`;

/**
 * Agent service for conversational AI interactions.
 */
export class AgentService {
  private client: Anthropic;
  private executor: CohesiveToolExecutor;
  private contextBuilder: ContextBuilder;
  private model: string;
  private maxTokens: number;
  private maxToolIterations: number;

  constructor(
    private container: AppContainer,
    config: AgentServiceConfig
  ) {
    this.client = new Anthropic({ apiKey: config.apiKey });
    this.executor = new CohesiveToolExecutor();
    this.contextBuilder = new ContextBuilder(container);
    this.model = config.model || 'claude-sonnet-4-20250514';
    this.maxTokens = config.maxTokens || 4096;
    this.maxToolIterations = config.maxToolIterations || 10;
  }

  /**
   * Process a chat message and return a response.
   */
  async chat(
    userMessage: string,
    conversationHistory: ConversationMessage[],
    ctx: RequestContext
  ): Promise<AgentResponse> {
    // Build system context
    const systemContext = await this.contextBuilder.build(ctx, { includeActivity: true });
    const contextPrompt = this.contextBuilder.formatForPrompt(systemContext);

    // Prepare messages for Claude
    const messages = this.prepareMessages(conversationHistory, userMessage);

    // Call Claude with tool support
    let response = await this.client.messages.create({
      model: this.model,
      max_tokens: this.maxTokens,
      system: SYSTEM_PROMPT + '\n\n' + contextPrompt,
      tools: ALL_TOOLS.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: t.input_schema,
      })),
      messages,
    });

    // Process response and handle tool calls
    const allToolCalls: ToolCall[] = [];
    const allToolResults: ToolCallResult[] = [];
    let messageContent = '';
    let iterations = 0;

    // Loop to handle multi-turn tool use
    while (response.stop_reason === 'tool_use' && iterations < this.maxToolIterations) {
      iterations++;

      // Extract tool calls from response
      const toolUseBlocks = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
      );

      // Execute each tool call
      const toolResults: ToolCallResult[] = [];
      for (const block of toolUseBlocks) {
        const toolCall: ToolCall = {
          id: block.id,
          name: block.name,
          input: block.input as Record<string, unknown>,
        };
        allToolCalls.push(toolCall);

        const result = await this.executor.execute(
          block.name,
          block.input as Record<string, unknown>,
          ctx,
          this.container
        );

        const toolResult: ToolCallResult = {
          toolCallId: block.id,
          result,
        };
        toolResults.push(toolResult);
        allToolResults.push(toolResult);
      }

      // Add the assistant response (with tool_use) and tool results to messages
      // This must happen BEFORE we get the next response
      messages.push(
        { role: 'assistant', content: response.content },
        {
          role: 'user',
          content: toolResults.map((tr) => ({
            type: 'tool_result' as const,
            tool_use_id: tr.toolCallId,
            content: JSON.stringify(tr.result),
          })),
        }
      );

      // Continue conversation with tool results
      response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        system: SYSTEM_PROMPT + '\n\n' + contextPrompt,
        tools: ALL_TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          input_schema: t.input_schema,
        })),
        messages,
      });
    }

    // Extract final text response
    for (const block of response.content) {
      if (block.type === 'text') {
        messageContent += block.text;
      }
    }

    return {
      message: messageContent,
      toolCalls: allToolCalls,
      toolResults: allToolResults,
    };
  }

  /**
   * Prepare messages for the Claude API.
   */
  private prepareMessages(
    history: ConversationMessage[],
    currentMessage: string
  ): Anthropic.MessageParam[] {
    const messages: Anthropic.MessageParam[] = [];

    for (const msg of history) {
      if (msg.role === 'user') {
        messages.push({ role: 'user', content: msg.content });
      } else {
        // Assistant message with potential tool calls
        const content: Anthropic.ContentBlockParam[] = [];

        if (msg.content) {
          content.push({ type: 'text', text: msg.content });
        }

        if (msg.toolCalls) {
          for (const tc of msg.toolCalls) {
            content.push({
              type: 'tool_use',
              id: tc.id,
              name: tc.name,
              input: tc.input,
            });
          }
        }

        if (content.length > 0) {
          messages.push({ role: 'assistant', content });
        }

        // Add tool results as user message
        if (msg.toolResults && msg.toolResults.length > 0) {
          messages.push({
            role: 'user',
            content: msg.toolResults.map((tr) => ({
              type: 'tool_result' as const,
              tool_use_id: tr.toolCallId,
              content: JSON.stringify(tr.result),
            })),
          });
        }
      }
    }

    // Add current message
    messages.push({ role: 'user', content: currentMessage });

    return messages;
  }

  /**
   * Get tools available to the agent.
   */
  getAvailableTools(): { name: string; description: string }[] {
    return ALL_TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
    }));
  }
}
