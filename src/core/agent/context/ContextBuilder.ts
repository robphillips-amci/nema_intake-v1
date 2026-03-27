/**
 * Context Builder
 *
 * Generates rich context for the AI agent about the current system state.
 */

import type { AppContainer } from '../../../container.js';
import type { RequestContext } from '../../context/RequestContext.js';
import type { EntityManifest } from '../../schema/manifest.js';

/**
 * System context provided to the AI agent.
 */
export interface AgentSystemContext {
  platform: {
    name: string;
    description: string;
  };
  entities: EntitySummary[];
  capabilities: CapabilitySummary[];
  recentActivity?: ActivitySummary[];
}

/**
 * Summary of an entity for context.
 */
export interface EntitySummary {
  name: string;
  description?: string;
  fields: { name: string; type: string; required: boolean }[];
  states: string[];
  capabilities: string[];
}

/**
 * Summary of a capability for context.
 */
export interface CapabilitySummary {
  name: string;
  description: string;
  provides: string[];
}

/**
 * Summary of recent activity.
 */
export interface ActivitySummary {
  timestamp: Date;
  entity: string;
  action: string;
  record_id: string;
}

/**
 * Standard capabilities available in the platform.
 */
const STANDARD_CAPABILITIES: CapabilitySummary[] = [
  {
    name: 'audit',
    description: 'Tracks all changes with who, what, when',
    provides: ['sys_created_at', 'sys_created_by', 'sys_updated_at', 'sys_updated_by'],
  },
  {
    name: 'assignment',
    description: 'Enables assignment to users/groups with rules',
    provides: ['assigned_to', 'assigned_at', 'assigned_by'],
  },
  {
    name: 'escalation',
    description: 'Time-based escalation when conditions are met',
    provides: ['escalation timers', 'notifications', 'auto-assignment'],
  },
  {
    name: 'approval',
    description: 'Requires approval before certain state transitions',
    provides: ['approval_state', 'approved_by', 'approved_at', 'approval_notes'],
  },
  {
    name: 'sla',
    description: 'Tracks time-based service level targets',
    provides: ['sla_target', 'sla_breached', 'sla_elapsed_minutes'],
  },
  {
    name: 'lifecycle',
    description: 'State engine with valid states and transitions',
    provides: ['sys_state', 'state transitions', 'transition rules'],
  },
];

/**
 * Builds context for the AI agent.
 */
export class ContextBuilder {
  constructor(private container: AppContainer) {}

  /**
   * Build the system context for the AI agent.
   */
  async build(
    ctx: RequestContext,
    options: { includeActivity?: boolean } = {}
  ): Promise<AgentSystemContext> {
    const entities = await this.getEntitySummaries();

    const context: AgentSystemContext = {
      platform: {
        name: 'Cohesive Platform',
        description:
          'AI-native enterprise platform with structural governance. All operations are validated against entity manifests and capability constraints. The platform enforces rules architecturally - violations are not possible regardless of request.',
      },
      entities,
      capabilities: STANDARD_CAPABILITIES,
    };

    if (options.includeActivity) {
      context.recentActivity = await this.getRecentActivity(ctx);
    }

    return context;
  }

  /**
   * Get summaries of all active entities.
   */
  private async getEntitySummaries(): Promise<EntitySummary[]> {
    const manifests = await this.container.db.query<{
      entity_name: string;
      manifest: EntityManifest;
    }>(
      `SELECT entity_name, manifest
       FROM manifests
       WHERE is_active = true
       ORDER BY entity_name`
    );

    return manifests.map((m) => ({
      name: m.entity_name,
      description: m.manifest.description,
      fields: (m.manifest.fields || []).map((f) => ({
        name: f.name,
        type: f.type,
        required: f.required || false,
      })),
      states: m.manifest.lifecycle?.states || [],
      capabilities: (m.manifest.capabilities || []).map((c) => c.capability),
    }));
  }

  /**
   * Get recent activity from traces.
   */
  private async getRecentActivity(ctx: RequestContext): Promise<ActivitySummary[]> {
    try {
      const traces = await this.container.db.query<{
        timestamp: Date;
        entity_name: string;
        event: string;
        record_id: string;
      }>(
        `SELECT timestamp, entity_name, event, record_id
         FROM traces
         ORDER BY timestamp DESC
         LIMIT 10`
      );

      return traces.map((t) => ({
        timestamp: t.timestamp,
        entity: t.entity_name,
        action: t.event,
        record_id: t.record_id,
      }));
    } catch {
      // Table might not exist yet
      return [];
    }
  }

  /**
   * Format the context as a prompt string for the AI.
   */
  formatForPrompt(context: AgentSystemContext): string {
    let prompt = `# System Context\n\n`;
    prompt += `${context.platform.description}\n\n`;

    prompt += `## Available Entities\n\n`;
    for (const entity of context.entities) {
      prompt += `### ${entity.name}\n`;
      if (entity.description) {
        prompt += `${entity.description}\n`;
      }
      if (entity.states.length > 0) {
        prompt += `**States:** ${entity.states.join(' → ')}\n`;
      }
      if (entity.capabilities.length > 0) {
        prompt += `**Capabilities:** ${entity.capabilities.join(', ')}\n`;
      }
      prompt += `**Fields:**\n`;
      const fieldsToShow = entity.fields.slice(0, 10); // Limit fields shown
      for (const field of fieldsToShow) {
        const requiredMarker = field.required ? ' (required)' : '';
        prompt += `  - ${field.name}: ${field.type}${requiredMarker}\n`;
      }
      if (entity.fields.length > 10) {
        prompt += `  - ... and ${entity.fields.length - 10} more fields\n`;
      }
      prompt += `\n`;
    }

    prompt += `## Available Capabilities\n\n`;
    for (const cap of context.capabilities) {
      prompt += `- **${cap.name}**: ${cap.description}\n`;
      prompt += `  Provides: ${cap.provides.join(', ')}\n`;
    }

    if (context.recentActivity?.length) {
      prompt += `\n## Recent Activity\n\n`;
      for (const activity of context.recentActivity.slice(0, 5)) {
        const time = activity.timestamp.toISOString();
        prompt += `- [${time}] ${activity.action} on ${activity.entity} (${activity.record_id})\n`;
      }
    }

    return prompt;
  }

  /**
   * Get a brief summary for status updates.
   */
  async getBriefSummary(): Promise<string> {
    const entities = await this.getEntitySummaries();
    const entityList = entities.map((e) => e.name).join(', ');

    return `Platform has ${entities.length} entities: ${entityList}`;
  }
}
