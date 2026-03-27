import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Mock Anthropic SDK - use vi.hoisted to ensure variables are available
const { mockMessagesCreate } = vi.hoisted(() => ({
  mockMessagesCreate: vi.fn()
}));

vi.mock('@anthropic-ai/sdk', () => {
  return {
    default: class {
      messages: any;
      constructor() {
        this.messages = {
          create: mockMessagesCreate
        };
      }
    }
  };
});

import { createChatEndpoint } from '../chat-endpoint.js';

describe('createChatEndpoint', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());

    // Mock MCP server
    app.locals.mcpServer = {
      getTools: vi.fn(() => [{ name: 'test_tool', description: 'Test', input_schema: { type: 'object', properties: {} } }]),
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
      {
        headers: {
          'X-User-ID': 'prototype-user-123',
          'X-Tenant-ID': 'tenant-1'
        }
      }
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
