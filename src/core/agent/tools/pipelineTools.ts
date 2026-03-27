/**
 * Pipeline Tools
 *
 * Tool definitions for entity creation via the multi-agent pipeline.
 */

import { ToolDefinition } from './types.js';

export const createEntityTool: ToolDefinition = {
  name: 'create_entity',
  description: `Create a new entity type in the platform. Returns a DRAFT for user confirmation before submitting to review.

IMPORTANT: This tool operates in two modes:
- mode='draft' (default): Generate and show draft for user to review and confirm
- mode='submit': Submit a confirmed draft to the review pipeline

NEVER auto-submit. Always show the draft first and wait for user confirmation.

Flow:
1. User describes entity → You call with mode='draft'
2. Show draft to user (what_i_heard + proposed fields)
3. User confirms or requests changes
4. Loop until user says "confirm"
5. Then call with mode='submit' and draft_id`,
  input_schema: {
    type: 'object',
    properties: {
      description: {
        type: 'string',
        description: 'Natural language description of the entity to create. Include: entity name, fields with their types, and any special requirements.',
      },
      mode: {
        type: 'string',
        enum: ['draft', 'submit'],
        description: 'draft = show for confirmation (default), submit = send confirmed draft to review pipeline',
      },
      draft_id: {
        type: 'string',
        description: 'Required when mode=submit. The draft ID to confirm and submit.',
      },
      modifications: {
        type: 'string',
        description: 'When updating an existing draft, describe the changes to make.',
      },
    },
    required: ['description'],
  },
};

export const getPipelineStatusTool: ToolDefinition = {
  name: 'get_pipeline_status',
  description: 'Get the current status of an entity creation pipeline. Shows the current stage, any validation results, and the generated manifest if available.',
  input_schema: {
    type: 'object',
    properties: {
      pipeline_id: {
        type: 'string',
        description: 'The pipeline ID returned from create_entity',
      },
    },
    required: ['pipeline_id'],
  },
};

export const listPendingReviewsTool: ToolDefinition = {
  name: 'list_pending_reviews',
  description: 'List all entity creation pipelines that are waiting for human review. Shows pending approvals with their risk levels and why they need review.',
  input_schema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

export const approveEntityTool: ToolDefinition = {
  name: 'approve_entity',
  description: 'Approve a pending entity creation. Only use when a human reviewer has confirmed the entity should be created.',
  input_schema: {
    type: 'object',
    properties: {
      approval_id: {
        type: 'string',
        description: 'The approval ID from list_pending_reviews',
      },
    },
    required: ['approval_id'],
  },
};

export const rejectEntityTool: ToolDefinition = {
  name: 'reject_entity',
  description: 'Reject a pending entity creation. Requires a reason explaining why the entity was rejected.',
  input_schema: {
    type: 'object',
    properties: {
      approval_id: {
        type: 'string',
        description: 'The approval ID from list_pending_reviews',
      },
      reason: {
        type: 'string',
        description: 'Explanation for why the entity is being rejected',
      },
    },
    required: ['approval_id', 'reason'],
  },
};

export const listApprovalsTool: ToolDefinition = {
  name: 'list_approvals',
  description: 'List approval history for audit purposes. Shows all approvals (pending, approved, rejected, auto-approved) with their details.',
  input_schema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        description: 'Maximum number of records to return (default: all)',
      },
    },
    required: [],
  },
};

export const getPipelineMetricsTool: ToolDefinition = {
  name: 'get_pipeline_metrics',
  description: `Get performance metrics for the entity creation pipeline. Shows:
- Total proposals and questions from Planner
- Validation pass rate (target: 99%+)
- Common rejection reasons (for improving Planner)

Use this to monitor pipeline health and identify improvement opportunities.`,
  input_schema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

export const pipelineTools: ToolDefinition[] = [
  createEntityTool,
  getPipelineStatusTool,
  listPendingReviewsTool,
  approveEntityTool,
  rejectEntityTool,
  listApprovalsTool,
  getPipelineMetricsTool,
];
