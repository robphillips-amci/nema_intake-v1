import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import rateLimit from 'express-rate-limit';
import type { ChatRequest, ChatResponse } from './types.js';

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

  router.post('/', chatLimiter as any, async (req, res) => {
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
          ],
          tools: mcpServer.getTools()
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
