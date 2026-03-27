/**
 * Agent API Routes
 *
 * HTTP endpoints for AI agent interactions.
 */

import { Router } from 'express';
import type { Response } from 'express';
import type { AuthenticatedRequest, ApiResponse } from '../types.js';
import { withContext, authMiddleware } from '../middleware/auth.js';
import type { AppContainer } from '../../container.js';
import {
  AgentService,
  ConversationMessage,
  AgentResponse,
} from '../../core/agent/AgentService.js';
import { ALL_TOOLS } from '../../core/agent/tools/index.js';

/**
 * Create agent routes.
 */
export function createAgentRoutes(container: AppContainer): Router {
  const router = Router();

  // Apply auth middleware to all agent routes (skip auth for development)
  router.use(authMiddleware({ skipAuth: true }));

  // Create agent service (API key from environment)
  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    console.warn('ANTHROPIC_API_KEY not set - agent endpoints will fail');
  }

  const agentService = new AgentService(container, { apiKey });

  // In-memory conversation storage (use Redis/DB in production)
  const conversations = new Map<string, ConversationMessage[]>();

  /**
   * POST /api/agent/chat
   * Send a message to the agent and get a response.
   */
  router.post(
    '/chat',
    withContext(async (req: AuthenticatedRequest, res: Response) => {
      const { message, conversation_id } = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'message is required' },
        } as ApiResponse<never>);
        return;
      }

      // Get or create conversation
      const convId = conversation_id || `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const history = conversations.get(convId) || [];

      try {
        // Get agent response
        const response = await agentService.chat(message, history, req.ctx);

        // Store in history
        history.push({ role: 'user', content: message });
        history.push({
          role: 'assistant',
          content: response.message,
          toolCalls: response.toolCalls,
          toolResults: response.toolResults,
        });
        conversations.set(convId, history);

        const apiResponse: ApiResponse<{
          conversation_id: string;
          message: string;
          tool_calls: Array<{
            id: string;
            name: string;
            input: Record<string, unknown>;
          }>;
          tool_results: Array<{
            tool_call_id: string;
            success: boolean;
            data?: unknown;
            error?: { code: string; message: string };
          }>;
        }> = {
          data: {
            conversation_id: convId,
            message: response.message,
            tool_calls: response.toolCalls,
            tool_results: response.toolResults.map((tr) => ({
              tool_call_id: tr.toolCallId,
              success: tr.result.success,
              data: tr.result.data,
              error: tr.result.error,
            })),
          },
        };

        res.json(apiResponse);
      } catch (error) {
        const err = error as Error;
        console.error('Agent chat error:', err);
        res.status(500).json({
          error: {
            code: 'AGENT_ERROR',
            message: err.message || 'Agent request failed',
          },
        } as ApiResponse<never>);
      }
    })
  );

  /**
   * GET /api/agent/conversation/:id
   * Get conversation history.
   */
  router.get(
    '/conversation/:id',
    withContext(async (req: AuthenticatedRequest, res: Response) => {
      const convId = String(req.params.id);
      const history = conversations.get(convId);

      if (!history) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Conversation not found' },
        } as ApiResponse<never>);
        return;
      }

      res.json({
        data: {
          conversation_id: convId,
          messages: history.map((m) => ({
            role: m.role,
            content: m.content,
            tool_calls: m.toolCalls,
            tool_results: m.toolResults?.map((tr) => ({
              tool_call_id: tr.toolCallId,
              success: tr.result.success,
              data: tr.result.data,
              error: tr.result.error,
            })),
          })),
        },
      } as ApiResponse<unknown>);
    })
  );

  /**
   * DELETE /api/agent/conversation/:id
   * Clear a conversation.
   */
  router.delete(
    '/conversation/:id',
    withContext(async (req: AuthenticatedRequest, res: Response) => {
      conversations.delete(String(req.params.id));
      res.status(204).send();
    })
  );

  /**
   * GET /api/agent/tools
   * List available tools.
   */
  router.get(
    '/tools',
    withContext(async (req: AuthenticatedRequest, res: Response) => {
      res.json({
        data: ALL_TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          input_schema: t.input_schema,
        })),
      } as ApiResponse<unknown>);
    })
  );

  /**
   * POST /api/agent/tools/:name/execute
   * Execute a tool directly (for testing/debugging).
   */
  router.post(
    '/tools/:name/execute',
    withContext(async (req: AuthenticatedRequest, res: Response) => {
      const toolName = String(req.params.name);
      const input = req.body.input || {};

      const tool = ALL_TOOLS.find((t) => t.name === toolName);
      if (!tool) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: `Tool not found: ${toolName}` },
        } as ApiResponse<never>);
        return;
      }

      try {
        const { CohesiveToolExecutor } = await import('../../core/agent/executor/ToolExecutor.js');
        const executor = new CohesiveToolExecutor();
        const result = await executor.execute(toolName, input, req.ctx, container);

        res.json({
          data: {
            tool: toolName,
            input,
            result,
          },
        } as ApiResponse<unknown>);
      } catch (error) {
        const err = error as Error;
        res.status(500).json({
          error: { code: 'EXECUTION_ERROR', message: err.message },
        } as ApiResponse<never>);
      }
    })
  );

  return router;
}
