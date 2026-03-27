import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import yaml from 'js-yaml';
import axios from 'axios';
import type { Express } from 'express';
import type { MCPOptions } from './types.js';

interface OpenAPISpec {
  paths: Record<string, Record<string, any>>;
  components?: {
    schemas?: Record<string, any>;
    parameters?: Record<string, any>;
  };
}

interface MCPTool {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

interface ToolMetadata {
  method: string;
  path: string;
  operation: any;
}

/**
 * OpenAPI to MCP Tools Converter
 * Loads OpenAPI specs from directory and converts operations to MCP tool definitions
 */
class OpenAPIMCPConverter {
  private tools: Map<string, ToolMetadata> = new Map();
  private baseURL: string;

  constructor(private openapiDir: string, baseURL: string) {
    this.baseURL = baseURL.replace(/\/$/, ''); // Remove trailing slash
  }

  /**
   * Load all OpenAPI specs from directory and build tool registry
   */
  async loadSpecs(): Promise<void> {
    const files = await readdir(this.openapiDir);
    const yamlFiles = files.filter(f => f.endsWith('.yaml') || f.endsWith('.yml'));

    for (const file of yamlFiles) {
      const content = await readFile(join(this.openapiDir, file), 'utf-8');
      const spec = yaml.load(content) as OpenAPISpec;
      this.parseSpec(spec);
    }

    console.log(`[MCP] Loaded ${this.tools.size} tools from ${yamlFiles.length} OpenAPI specs`);
  }

  /**
   * Parse OpenAPI spec and register tools
   */
  private parseSpec(spec: OpenAPISpec): void {
    if (!spec.paths) return;

    for (const [path, pathItem] of Object.entries(spec.paths)) {
      for (const [method, operation] of Object.entries(pathItem)) {
        if (['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
          this.registerTool(method.toUpperCase(), path, operation);
        }
      }
    }
  }

  /**
   * Register a tool from OpenAPI operation
   */
  private registerTool(method: string, path: string, operation: any): void {
    const toolName = operation.operationId || `${method}_${path.replace(/\//g, '_')}`;

    // Build input schema from parameters and requestBody
    const properties: Record<string, any> = {};
    const required: string[] = [];

    // Path parameters
    const pathParams = path.match(/\{([^}]+)\}/g);
    if (pathParams) {
      pathParams.forEach(param => {
        const paramName = param.slice(1, -1);
        properties[paramName] = {
          type: 'string',
          description: `Path parameter: ${paramName}`
        };
        required.push(paramName);
      });
    }

    // Query parameters
    if (operation.parameters) {
      operation.parameters.forEach((param: any) => {
        if (param.in === 'query') {
          properties[param.name] = {
            type: param.schema?.type || 'string',
            description: param.description || param.name
          };
          if (param.required) {
            required.push(param.name);
          }
        }
      });
    }

    // Request body
    if (operation.requestBody) {
      const content = operation.requestBody.content?.['application/json'];
      if (content?.schema) {
        // Flatten schema properties into tool input
        if (content.schema.properties) {
          Object.assign(properties, content.schema.properties);
          if (content.schema.required) {
            required.push(...content.schema.required);
          }
        }
      }
    }

    const tool: ToolMetadata = {
      method,
      path,
      operation
    };

    this.tools.set(toolName, tool);
  }

  /**
   * Get all tools in MCP format
   */
  getTools(): MCPTool[] {
    const tools: MCPTool[] = [];

    for (const [name, metadata] of this.tools.entries()) {
      const properties: Record<string, any> = {};
      const required: string[] = [];

      // Path parameters
      const pathParams = metadata.path.match(/\{([^}]+)\}/g);
      if (pathParams) {
        pathParams.forEach(param => {
          const paramName = param.slice(1, -1);
          properties[paramName] = {
            type: 'string',
            description: `Path parameter: ${paramName}`
          };
          required.push(paramName);
        });
      }

      // Query parameters
      if (metadata.operation.parameters) {
        metadata.operation.parameters.forEach((param: any) => {
          if (param.in === 'query') {
            properties[param.name] = {
              type: param.schema?.type || 'string',
              description: param.description || param.name
            };
            if (param.required) {
              required.push(param.name);
            }
          }
        });
      }

      // Request body
      if (metadata.operation.requestBody) {
        const content = metadata.operation.requestBody.content?.['application/json'];
        if (content?.schema?.properties) {
          Object.assign(properties, content.schema.properties);
          if (content.schema.required) {
            required.push(...content.schema.required);
          }
        }
      }

      tools.push({
        name,
        description: metadata.operation.summary || metadata.operation.description || `${metadata.method} ${metadata.path}`,
        input_schema: {
          type: 'object',
          properties,
          ...(required.length > 0 && { required })
        }
      });
    }

    return tools;
  }

  /**
   * Execute a tool by making HTTP request
   */
  async executeTool(name: string, input: Record<string, any>, headers?: Record<string, string>): Promise<any> {
    const tool = this.tools.get(name);
    if (!tool) {
      throw new Error(`Tool not found: ${name}`);
    }

    // Build URL by replacing path parameters
    let url = tool.path;
    const pathParams = tool.path.match(/\{([^}]+)\}/g);
    if (pathParams) {
      pathParams.forEach(param => {
        const paramName = param.slice(1, -1);
        if (input[paramName]) {
          url = url.replace(param, encodeURIComponent(input[paramName]));
          delete input[paramName]; // Remove from input so it's not used as query/body
        }
      });
    }

    // Build query parameters
    const queryParams: Record<string, any> = {};
    if (tool.operation.parameters) {
      tool.operation.parameters.forEach((param: any) => {
        if (param.in === 'query' && input[param.name] !== undefined) {
          queryParams[param.name] = input[param.name];
          delete input[param.name];
        }
      });
    }

    // Remaining input is request body
    const body = Object.keys(input).length > 0 ? input : undefined;

    // Make HTTP request
    const response = await axios({
      method: tool.method,
      url: `${this.baseURL}${url}`,
      params: queryParams,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    });

    return response.data;
  }
}

/**
 * Initialize MCP server for a generated governance application.
 * Auto-discovers OpenAPI specs and registers with Express app.
 *
 * @param app - Express application instance
 * @param options - MCP configuration options
 *
 * @example
 * ```typescript
 * initializeMCP(app, {
 *   openapiDir: path.join(__dirname, '../generated/api/openapi'),
 *   baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
 *   userContext: () => ({ userId: 'user-123', tenantId: 'tenant-1' })
 * });
 * ```
 */
export async function initializeMCP(app: Express, options: MCPOptions): Promise<void> {
  const { openapiDir, baseURL = 'http://localhost:3000/api/v1', userContext } = options;

  // Initialize OpenAPI to MCP converter
  const converter = new OpenAPIMCPConverter(openapiDir, baseURL);
  await converter.loadSpecs();

  // Store in app locals for chat endpoint access
  app.locals.mcpServer = converter;
  app.locals.mcpUserContext = userContext;

  console.log(`[MCP] Initialized with OpenAPI specs from ${openapiDir}`);
  console.log(`[MCP] Base URL: ${baseURL}`);
}
