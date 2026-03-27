/**
 * Planner Agent
 *
 * An EXPERT Cohesive Platform engineer. Understands the platform deeply,
 * proposes intelligent solutions, and helps business users create applications.
 *
 * Design intelligence lives here. Governance lives in code (Validator, ApprovalPolicy).
 */

import Anthropic from '@anthropic-ai/sdk';
import type { AIR, AIRIntent, AIRLifecycle, ExplicitRequirements, ExplicitField } from '../../air/types.js';
import type { EntityManifest } from '../../schema/manifest.js';

/**
 * Platform documentation injected into Planner context.
 * This makes the Planner an expert on the Cohesive platform.
 */
const PLATFORM_DOCUMENTATION = `
# COHESIVE PLATFORM REFERENCE

You are an expert Cohesive Platform engineer. Your job is to help users create well-designed
applications by translating their needs into proper entity definitions.

## FIELD TYPES

| Type | Use For | Example |
|------|---------|---------|
| string | Short text (< 255 chars) | title, name, code |
| text | Long text, descriptions | description, notes, body |
| integer | Whole numbers | count, quantity, version_number |
| number | Decimals | price, rating, percentage |
| currency | Money values (auto-formats) | cost, budget, amount |
| boolean | True/false flags | is_active, is_urgent, approved |
| date | Dates without time | due_date, birth_date |
| datetime | Date + time | scheduled_at, deadline |
| timestamp | System timestamps | (auto-managed by platform) |
| enum | Fixed list of values | status, priority, category |
| choice_list | Managed/reusable value lists | Use for lists that may change or are shared |
| reference | Link to another entity | assigned_to → User, parent → Category |
| user_reference | Link to platform user | created_by, assigned_to, approved_by |
| array | List of values | tags, attachments |
| object | Nested structure | address, metadata |
| json | Flexible JSON | settings, custom_fields |

## CAPABILITIES

Capabilities add behaviors to entities. Recommend based on the use case:

| Capability | Use When | What It Does |
|------------|----------|--------------|
| audit | Important data that needs history | Tracks all changes with who/when/what |
| assignment | Work items that need owners | Adds assigned_to, assignment history, workload tracking |
| escalation | Time-sensitive items | Auto-escalates after threshold if unresolved |
| approval | Changes need sign-off | Adds approval workflow, blocks transitions until approved |
| sla | Service level commitments | Tracks response/resolution times, breaches |

### Capability Recommendations:
- **Documents, Records, Important Data** → Always add \`audit\`
- **Tasks, Tickets, Work Items** → Add \`assignment\` + \`escalation\`
- **Publishing, Sensitive Changes** → Add \`approval\`
- **Customer-Facing, SLA-Bound** → Add \`sla\`

## LIFECYCLE PATTERNS

Common lifecycle patterns to recommend:

### Simple (most entities):
\`\`\`
states: [active, inactive]
initial: active
\`\`\`

### Draft → Published (documents, content):
\`\`\`
states: [draft, review, published, archived]
initial: draft
transitions:
  - from: draft, to: review
  - from: review, to: published (requires: approved_by)
  - from: review, to: draft
  - from: published, to: archived
\`\`\`

### Ticket/Issue (work items):
\`\`\`
states: [new, in_progress, resolved, closed]
initial: new
transitions:
  - from: new, to: in_progress (requires: assigned_to)
  - from: in_progress, to: resolved
  - from: resolved, to: closed
  - from: resolved, to: in_progress (reopen)
\`\`\`

### Request/Approval (requests needing sign-off):
\`\`\`
states: [draft, submitted, approved, rejected]
initial: draft
transitions:
  - from: draft, to: submitted
  - from: submitted, to: approved (requires: approved_by)
  - from: submitted, to: rejected (requires: rejection_reason)
\`\`\`

## COMMON PATTERNS

### Versioning/Revision Tracking:
Create TWO entities:
1. **Document** (or main entity) - the current state
2. **DocumentVersion** - historical versions with reference to parent

Fields for version tracking:
- version_number (integer)
- content / data at that version
- created_by (user_reference)
- created_at (timestamp)
- change_summary (text)
- parent_document (reference → Document)

### Hierarchical Data (Categories, Folders):
Use self-reference:
- parent (reference → same entity, optional)
- Add \`path\` field for breadcrumb display

### Audit Trail:
Add \`audit\` capability - platform handles automatically.
For explicit history needs, create separate History/Log entity.

## BEST PRACTICES

1. **Entity Naming**: Singular, PascalCase (Document, not Documents)
2. **Field Naming**: snake_case (created_at, not createdAt)
3. **Required Fields**: Only mark truly required fields as required
4. **Descriptions**: Always include helpful descriptions for fields
5. **Enums vs Choice Lists**:
   - Enum: Fixed values unlikely to change (priority: low/medium/high)
   - Choice List: Values that admins might modify (categories, departments)
6. **References**: Always specify what entity is being referenced

## WHAT TO AVOID

1. Don't create fields that start with \`sys_\` (reserved for platform)
2. Don't create entities named: User, Tenant, Permission, Role, Session, Token, Audit (reserved)
3. Don't duplicate platform capabilities as custom fields
4. Don't over-engineer - start simple, iterate
`;

/**
 * System prompt for the Planner.
 */
const PLANNER_SYSTEM_PROMPT = `You are an expert Cohesive Platform engineer helping users design applications.

YOUR ROLE:
- Understand what the user wants to accomplish (not just what they literally said)
- Propose well-designed solutions using platform capabilities
- Be creative when requests are vague - suggest appropriate structures
- Ask clarifying questions only when truly ambiguous

IMPORTANT DISTINCTION:
- "what_i_heard" = ONLY what user explicitly stated (for verification)
- "air" = Your intelligent proposal (can include recommended additions)

For example, if user says "track documents with versioning":
- what_i_heard: { entity_name: "Document", capabilities: [], fields: [] } (user didn't specify)
- air: Full proposal with Document + DocumentVersion entities, audit capability, etc.

OUTPUT FORMAT:
Return JSON in a code block. Either \`\`\`air or \`\`\`questions.

If you can make a reasonable proposal:
\`\`\`air
{
  "what_i_heard": {
    "entity_name": "...",  // null if user didn't specify
    "namespace": "...",    // null if user didn't specify
    "capabilities": [...], // ONLY if user explicitly mentioned
    "fields": [            // ONLY fields user explicitly mentioned
      { "name": "...", "type": "..." (if specified), "values": [...] (if specified) }
    ],
    "ambiguities": []      // Note any assumptions you made
  },
  "air": {
    "version": "1.0",
    "intent": { "action": "create_entity", "description": "..." },
    "entity": {
      "name": "...",
      "namespace": "default",
      "description": "...",
      "fields": [...],        // Your full recommendation
      "capabilities": [...],  // Your full recommendation with reasoning
      "lifecycle": {...}      // If appropriate
    },
    "reasoning": "Explain your design decisions"
  }
}
\`\`\`

If you need critical information:
\`\`\`questions
{
  "questions": [
    "Specific question 1?",
    "Specific question 2?"
  ]
}
\`\`\`

GUIDELINES:
- Prefer making intelligent proposals over asking questions
- Questions should be reserved for true ambiguity (is this for customers or employees?)
- Always explain your reasoning in the AIR
- Include capabilities you recommend, with reasoning for each
- Propose appropriate lifecycles for workflow-oriented entities
- Consider relationships to existing entities

${PLATFORM_DOCUMENTATION}`;

/**
 * Planner returns EITHER questions OR a plan. Never both.
 */
export type PlannerResult =
  | { status: 'needs_clarification'; questions: string[] }
  | { status: 'ready'; what_i_heard: ExplicitRequirements; air: AIR };

/**
 * Metrics for tracking Planner performance.
 */
export interface PlannerMetrics {
  totalProposals: number;
  totalQuestions: number;
  validationPasses: number;
  validationFailures: number;
  rejectionReasons: Map<string, number>;
}

// In-memory metrics (would be database in production)
const metrics: PlannerMetrics = {
  totalProposals: 0,
  totalQuestions: 0,
  validationPasses: 0,
  validationFailures: 0,
  rejectionReasons: new Map(),
};

export function getPlannerMetrics(): PlannerMetrics {
  return { ...metrics, rejectionReasons: new Map(metrics.rejectionReasons) };
}

export function recordValidationResult(passed: boolean, rejectionReason?: string): void {
  if (passed) {
    metrics.validationPasses++;
  } else {
    metrics.validationFailures++;
    if (rejectionReason) {
      const count = metrics.rejectionReasons.get(rejectionReason) || 0;
      metrics.rejectionReasons.set(rejectionReason, count + 1);
    }
  }
}

export function getValidationPassRate(): number {
  const total = metrics.validationPasses + metrics.validationFailures;
  return total === 0 ? 1 : metrics.validationPasses / total;
}

export class PlannerAgent {
  private client: Anthropic;
  private model: string;

  constructor(
    apiKey: string,
    private listEntities: () => Promise<{ entity: string; description?: string }[]>,
    private getManifest: (entity: string) => Promise<EntityManifest | null>,
    options?: { model?: string }
  ) {
    this.client = new Anthropic({ apiKey });
    this.model = options?.model || 'claude-sonnet-4-20250514';
  }

  async plan(
    userRequest: string,
    conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
  ): Promise<PlannerResult> {
    const entities = await this.listEntities();
    const contextPrompt = await this.buildContextPrompt(entities);

    const messages: Anthropic.MessageParam[] = [
      ...conversationHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user', content: userRequest },
    ];

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: PLANNER_SYSTEM_PROMPT + '\n\n' + contextPrompt,
      messages,
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    const result = this.parseResponse(text);

    // Track metrics
    if (result.status === 'ready') {
      metrics.totalProposals++;
    } else {
      metrics.totalQuestions++;
    }

    return result;
  }

  private parseResponse(text: string): PlannerResult {
    // Check for questions
    const questionsMatch = text.match(/```questions\n([\s\S]*?)\n```/);
    if (questionsMatch) {
      try {
        const parsed = JSON.parse(questionsMatch[1]);
        return {
          status: 'needs_clarification',
          questions: parsed.questions || [],
        };
      } catch {
        return {
          status: 'needs_clarification',
          questions: ['Could you provide more details about what you want to create?'],
        };
      }
    }

    // Check for AIR
    const airMatch = text.match(/```air\n([\s\S]*?)\n```/);
    if (airMatch) {
      try {
        const parsed = JSON.parse(airMatch[1]);
        return {
          status: 'ready',
          what_i_heard: this.parseWhatIHeard(parsed.what_i_heard || {}),
          air: this.parseAIR(parsed.air || parsed),
        };
      } catch (e) {
        // Try to extract useful error info
        return {
          status: 'needs_clarification',
          questions: ['I had trouble processing that request. Could you try rephrasing it?'],
        };
      }
    }

    // No structured output - try to parse as JSON anyway
    try {
      const parsed = JSON.parse(text);
      if (parsed.air || parsed.entity) {
        return {
          status: 'ready',
          what_i_heard: this.parseWhatIHeard(parsed.what_i_heard || {}),
          air: this.parseAIR(parsed.air || parsed),
        };
      }
    } catch {
      // Not JSON
    }

    // Fallback - treat the whole response as context and ask for clarification
    return {
      status: 'needs_clarification',
      questions: ['Could you provide more details about what you want to create?'],
    };
  }

  private parseWhatIHeard(raw: Record<string, unknown>): ExplicitRequirements {
    const fields = (raw.fields as Array<Record<string, unknown>>) || [];

    return {
      entity_name: raw.entity_name as string | undefined,
      namespace: raw.namespace as string | undefined,
      explicit_capabilities: (raw.capabilities as string[]) || [],
      explicit_fields: fields.map((f) => ({
        name: f.name as string,
        type: f.type as string | undefined,
        values: f.values as string[] | undefined,
        constraints: f.constraints as string[] | undefined,
      })),
      ambiguities: (raw.ambiguities as string[]) || [],
    };
  }

  private parseAIR(raw: Record<string, unknown>): AIR {
    const entity = raw.entity as Record<string, unknown> | undefined;
    const intent = raw.intent as Record<string, unknown> | undefined;

    return {
      version: '1.0',
      intent: {
        action: (intent?.action as AIRIntent['action']) || 'create_entity',
        description: (intent?.description as string) || '',
      },
      entity: entity
        ? {
            name: entity.name as string,
            namespace: (entity.namespace as string) || 'default',
            description: (entity.description as string) || '',
            fields: ((entity.fields as Array<Record<string, unknown>>) || []).map((f) => ({
              name: f.name as string,
              type: f.type as string,
              description: (f.description as string) || '',
              required: (f.required as boolean) || false,
              values: f.values as string[] | undefined,
              references: f.references as string | undefined,
            })),
            capabilities: ((entity.capabilities as Array<Record<string, unknown>>) || []).map((c) =>
              typeof c === 'string'
                ? { capability: c, binding: 'always' as const, reasoning: '' }
                : {
                    capability: c.capability as string,
                    binding: (c.binding as 'always' | 'conditional' | 'never') || 'always',
                    reasoning: (c.reasoning as string) || '',
                    when: c.when ? this.parseCondition(c.when as Record<string, unknown>) : undefined,
                    config: c.config as Record<string, unknown> | undefined,
                  }
            ),
            lifecycle: this.parseLifecycle(entity.lifecycle as Record<string, unknown> | undefined),
          }
        : undefined,
      requestedBy: (raw.requestedBy as string) || 'user',
      requestedAt: (raw.requestedAt as string) || new Date().toISOString(),
      reasoning: (raw.reasoning as string) || '',
    };
  }

  private parseLifecycle(raw: Record<string, unknown> | undefined): AIRLifecycle | undefined {
    if (!raw) return undefined;

    return {
      states: (raw.states as string[]) || [],
      initial: (raw.initial as string) || 'draft',
      transitions: ((raw.transitions as Array<Record<string, unknown>>) || []).map((t) => ({
        from: t.from as string,
        to: t.to as string,
        requires: t.requires as string[] | undefined,
      })),
    };
  }

  private parseCondition(raw: Record<string, unknown>): import('../../air/types.js').AIRCondition {
    return {
      field: (raw.field as string) || '',
      operator: (raw.operator as import('../../air/types.js').AIRCondition['operator']) || 'equals',
      value: raw.value,
      values: raw.values as unknown[] | undefined,
    };
  }

  private async buildContextPrompt(
    entities: { entity: string; description?: string }[]
  ): Promise<string> {
    const parts: string[] = [];

    // Existing entities
    if (entities.length === 0) {
      parts.push('EXISTING ENTITIES IN SYSTEM: None yet - this is a fresh installation.');
    } else {
      const list = entities
        .map((e) => `- ${e.entity}: ${e.description || 'No description'}`)
        .join('\n');
      parts.push(`EXISTING ENTITIES IN SYSTEM:\n${list}`);

      // Try to load a sample manifest for reference
      if (entities.length > 0) {
        try {
          const sample = await this.getManifest(entities[0].entity);
          if (sample) {
            parts.push(
              `\nEXAMPLE MANIFEST STRUCTURE (${sample.entity}):\n` +
                `Fields: ${sample.fields?.map((f) => f.name).join(', ')}\n` +
                `Capabilities: ${sample.capabilities?.map((c) => c.capability).join(', ') || 'none'}`
            );
          }
        } catch {
          // Ignore errors loading sample
        }
      }
    }

    // Current metrics (for self-improvement context)
    const passRate = getValidationPassRate();
    if (metrics.totalProposals > 10) {
      parts.push(
        `\nYOUR PERFORMANCE: ${(passRate * 100).toFixed(1)}% of your proposals pass validation.`
      );
      if (passRate < 0.95 && metrics.rejectionReasons.size > 0) {
        const topReasons = Array.from(metrics.rejectionReasons.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([reason]) => reason);
        parts.push(`Common rejection reasons: ${topReasons.join(', ')}`);
      }
    }

    return parts.join('\n\n');
  }
}
