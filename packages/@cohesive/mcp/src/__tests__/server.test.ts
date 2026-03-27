import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';

// Mock YAML content for tests
const mockYaml = `
paths:
  /api/v1/incidents:
    get:
      operationId: listIncidents
      summary: List all incidents
      parameters:
        - name: status
          in: query
          schema:
            type: string
          description: Filter by status
    post:
      operationId: createIncident
      summary: Create new incident
      requestBody:
        content:
          application/json:
            schema:
              properties:
                title:
                  type: string
                status:
                  type: string
              required:
                - title
  /api/v1/incidents/{id}:
    get:
      operationId: getIncident
      summary: Get incident by ID
`;

// Mock fs/promises BEFORE importing server
vi.mock('fs/promises', () => {
  const mocked = {
    readdir: vi.fn(async () => ['incidents.yaml', 'locations.yaml']),
    readFile: vi.fn(async () => mockYaml),
    // Provide other exports to satisfy TypeScript
    writeFile: vi.fn(),
    mkdir: vi.fn(),
    access: vi.fn()
  };
  return {
    ...mocked,
    default: mocked
  };
});

// Mock js-yaml BEFORE importing server
vi.mock('js-yaml', () => ({
  default: {
    load: vi.fn((content: string) => {
      // Return parsed OpenAPI spec structure
      return {
        paths: {
          '/api/v1/incidents': {
            get: {
              operationId: 'listIncidents',
              summary: 'List all incidents',
              parameters: [
                { name: 'status', in: 'query', schema: { type: 'string' }, description: 'Filter by status' }
              ]
            },
            post: {
              operationId: 'createIncident',
              summary: 'Create new incident',
              requestBody: {
                content: {
                  'application/json': {
                    schema: {
                      properties: {
                        title: { type: 'string' },
                        status: { type: 'string' }
                      },
                      required: ['title']
                    }
                  }
                }
              }
            }
          },
          '/api/v1/incidents/{id}': {
            get: {
              operationId: 'getIncident',
              summary: 'Get incident by ID'
            }
          }
        }
      };
    })
  }
}));

// NOW import server after mocks are set up
import { initializeMCP } from '../server.js';
import type { MCPOptions } from '../types.js';

describe('initializeMCP', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    vi.clearAllMocks();
  });

  it('should initialize MCP server with correct options', async () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi',
      baseURL: 'http://localhost:3000/api/v1',
      userContext: () => ({ userId: 'user-1', tenantId: 'tenant-1' })
    };

    await initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
    expect(app.locals.mcpUserContext).toBe(options.userContext);
  });

  it('should use default baseURL if not provided', async () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    await initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
  });

  it('should store mcpServer in app.locals with getTools and executeTool methods', async () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    await initializeMCP(app, options);

    expect(app.locals.mcpServer).toBeDefined();
    expect(app.locals.mcpServer.getTools).toBeDefined();
    expect(app.locals.mcpServer.executeTool).toBeDefined();
  });

  it('should parse OpenAPI specs and register tools', async () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi',
      baseURL: 'http://localhost:3000/api/v1'
    };

    await initializeMCP(app, options);

    const tools = app.locals.mcpServer.getTools();
    expect(tools).toBeDefined();
    expect(Array.isArray(tools)).toBe(true);
    expect(tools.length).toBeGreaterThan(0);

    // Should have extracted operations from mocked spec
    const toolNames = tools.map((t: any) => t.name);
    expect(toolNames).toContain('listIncidents');
    expect(toolNames).toContain('createIncident');
    expect(toolNames).toContain('getIncident');
  });

  it('should create tool schemas with correct structure', async () => {
    const options: MCPOptions = {
      openapiDir: '/path/to/openapi'
    };

    await initializeMCP(app, options);

    const tools = app.locals.mcpServer.getTools();
    const listIncidents = tools.find((t: any) => t.name === 'listIncidents');

    expect(listIncidents).toBeDefined();
    expect(listIncidents.description).toBe('List all incidents');
    expect(listIncidents.input_schema).toBeDefined();
    expect(listIncidents.input_schema.type).toBe('object');
    expect(listIncidents.input_schema.properties).toBeDefined();
    expect(listIncidents.input_schema.properties.status).toBeDefined();
  });
});
