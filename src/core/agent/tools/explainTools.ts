/**
 * Explainability Tools
 *
 * Tool definitions for understanding and explaining system behavior.
 */

import { ToolDefinition } from './types.js';

export const getTraceTool: ToolDefinition = {
  name: 'get_trace',
  description: `Get the execution trace for a record, showing exactly what happened during each operation: which capabilities were evaluated, which activated, what actions were taken, and why. Essential for answering "why did/didn't X happen?"`,
  input_schema: {
    type: 'object',
    properties: {
      record_id: {
        type: 'string',
        description: 'The record ID to get traces for',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of trace entries (default: 10)',
      },
    },
    required: ['record_id'],
  },
};

export const explainCapabilitiesTool: ToolDefinition = {
  name: 'explain_capabilities',
  description: `Explain which capabilities would be active for a record given its current state. Shows binding conditions and whether they evaluate to true/false. Useful for understanding why certain behaviors are or aren't happening.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      record_id: {
        type: 'string',
        description:
          'Specific record to evaluate against (optional - if omitted, shows all capability bindings)',
      },
    },
    required: ['entity'],
  },
};

export const getManifestTool: ToolDefinition = {
  name: 'get_manifest',
  description:
    'Get the full manifest for an entity, showing fields, capabilities, lifecycle states, transitions, and access rules. This is the source of truth for entity behavior.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
    },
    required: ['entity'],
  },
};

export const listEntitiesTool: ToolDefinition = {
  name: 'list_entities',
  description:
    'List all available entities in the system with their descriptions. Use this to discover what entities exist before operating on them.',
  input_schema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

export const validateTransitionTool: ToolDefinition = {
  name: 'validate_transition',
  description: `Check if a state transition would be allowed WITHOUT actually performing it. Returns whether the transition is valid and, if not, explains why (missing required fields, blocked by capability, invalid transition path).`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      record_id: {
        type: 'string',
        description: 'The record ID',
      },
      to_state: {
        type: 'string',
        description: 'The target state to validate',
      },
    },
    required: ['entity', 'record_id', 'to_state'],
  },
};

export const explainTools: ToolDefinition[] = [
  getTraceTool,
  explainCapabilitiesTool,
  getManifestTool,
  listEntitiesTool,
  validateTransitionTool,
];
