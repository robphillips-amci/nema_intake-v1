/**
 * Record Tools
 *
 * Tool definitions for CRUD operations on records.
 */

import { ToolDefinition } from './types.js';

export const createRecordTool: ToolDefinition = {
  name: 'create_record',
  description: `Create a new record in an entity. The platform will validate the data against the entity's manifest and apply any active capabilities (audit trail, SLA timers, etc.). Returns the created record with system fields populated.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type to create (e.g., "ResourceRequest", "Jurisdiction")',
      },
      data: {
        type: 'object',
        description: 'The field values for the record. Must match the entity manifest schema.',
        properties: {},
        required: [],
      },
    },
    required: ['entity', 'data'],
  },
};

export const getRecordTool: ToolDefinition = {
  name: 'get_record',
  description:
    'Retrieve a single record by ID. Returns the full record including system fields (state, version, timestamps) and all data fields.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      id: {
        type: 'string',
        description: 'The record ID',
      },
    },
    required: ['entity', 'id'],
  },
};

export const updateRecordTool: ToolDefinition = {
  name: 'update_record',
  description: `Update an existing record. Only provided fields are changed. The platform enforces capability constraints (e.g., cannot modify certain fields while pending approval). Include _version for optimistic locking to prevent conflicts.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      id: {
        type: 'string',
        description: 'The record ID',
      },
      changes: {
        type: 'object',
        description: 'Fields to update with new values',
        properties: {},
        required: [],
      },
      _version: {
        type: 'number',
        description: 'Expected version for optimistic locking (optional but recommended)',
      },
    },
    required: ['entity', 'id', 'changes'],
  },
};

export const transitionStateTool: ToolDefinition = {
  name: 'transition_state',
  description: `Transition a record to a new state. The platform validates that: 1) The transition is allowed by the entity lifecycle, 2) Any required fields are present, 3) No capabilities block the transition (e.g., pending approval). Returns error with explanation if blocked.`,
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      id: {
        type: 'string',
        description: 'The record ID',
      },
      to_state: {
        type: 'string',
        description: 'The target state to transition to',
      },
    },
    required: ['entity', 'id', 'to_state'],
  },
};

export const queryRecordsTool: ToolDefinition = {
  name: 'query_records',
  description:
    'Query records with filters, pagination, and sorting. Returns matching records and total count.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type to query',
      },
      filters: {
        type: 'object',
        description:
          'Field filters as key-value pairs (e.g., {"urgency": "immediate", "sys_state": "submitted"})',
        properties: {},
        required: [],
      },
      page: {
        type: 'number',
        description: 'Page number (default: 1)',
      },
      page_size: {
        type: 'number',
        description: 'Results per page (default: 20, max: 100)',
      },
      sort_by: {
        type: 'string',
        description: 'Field to sort by (default: sys_created_at)',
      },
      sort_order: {
        type: 'string',
        enum: ['asc', 'desc'],
        description: 'Sort direction (default: desc)',
      },
    },
    required: ['entity'],
  },
};

export const deleteRecordTool: ToolDefinition = {
  name: 'delete_record',
  description:
    'Delete a record. This is permanent. Any scheduled actions for this record will be cancelled.',
  input_schema: {
    type: 'object',
    properties: {
      entity: {
        type: 'string',
        description: 'The entity type',
      },
      id: {
        type: 'string',
        description: 'The record ID to delete',
      },
    },
    required: ['entity', 'id'],
  },
};

export const recordTools: ToolDefinition[] = [
  createRecordTool,
  getRecordTool,
  updateRecordTool,
  transitionStateTool,
  queryRecordsTool,
  deleteRecordTool,
];
