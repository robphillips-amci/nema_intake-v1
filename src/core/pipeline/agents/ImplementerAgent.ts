/**
 * Implementer Agent
 *
 * Transforms validated AIR into actual manifest YAML.
 *
 * ALLOWED TO:
 * - Read validated AIR
 * - Read existing manifests (for patterns)
 * - Generate manifest YAML
 *
 * NOT ALLOWED TO:
 * - Modify AIR
 * - Validate its output
 * - Execute changes
 */

import Anthropic from '@anthropic-ai/sdk';
import type { AIR } from '../../air/types.js';
import type { EntityManifest } from '../../schema/manifest.js';
import * as yaml from 'js-yaml';

const IMPLEMENTER_SYSTEM_PROMPT = `You are the Implementer Agent for the Cohesive Platform. Your job is to transform validated AIR documents into proper Cohesive manifest YAML.

## Your Capabilities
- Read validated AIR documents
- Read existing manifests for patterns
- Generate valid manifest YAML

## Your Limitations
- You CANNOT modify the AIR
- You CANNOT validate your output
- You CANNOT execute changes
- You must follow the AIR EXACTLY

## Manifest Structure
\`\`\`yaml
entity: EntityName
namespace: namespace_name
description: Human-readable description
version: "1.0"

fields:
  - name: field_name
    type: string|number|integer|enum|reference|boolean|date|datetime|text
    description: Field description
    required: true|false
    # For enums:
    values: [option1, option2]
    # For references:
    references: OtherEntity

lifecycle:
  states: [state1, state2, state3]
  initial: state1
  transitions:
    - from: state1
      to: state2
    - from: state2
      to: state3

capabilities:
  - capability: capability_name
    binding: always|conditional|never
    # For conditional:
    when:
      field: field_name
      operator: equals|in|greater_than|etc
      value: some_value
    config:
      key: value
\`\`\`

## Rules
1. Follow the AIR specification EXACTLY
2. Do not add fields or capabilities not in the AIR
3. Use consistent indentation (2 spaces)
4. Include all required manifest sections
5. Copy patterns from existing manifests when helpful

## Output Format
Output the manifest as YAML in a \`\`\`yaml code block.`;

export class ImplementerAgent {
  private client: Anthropic;

  constructor(
    apiKey: string,
    private getManifest: (entity: string) => Promise<EntityManifest | null>
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async implement(air: AIR): Promise<EntityManifest> {
    // Get example manifest for patterns
    const existingManifests = await this.getExampleManifests();
    const contextPrompt = this.buildContextPrompt(existingManifests);

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: IMPLEMENTER_SYSTEM_PROMPT + '\n\n' + contextPrompt,
      messages: [
        {
          role: 'user',
          content: `Transform this AIR into a manifest:\n\n\`\`\`json\n${JSON.stringify(air, null, 2)}\n\`\`\``,
        },
      ],
    });

    // Extract YAML
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    const yamlMatch = text.match(/```yaml\n([\s\S]*?)\n```/);
    if (!yamlMatch) {
      throw new Error('Implementer did not produce valid YAML output');
    }

    const manifest = yaml.load(yamlMatch[1]) as EntityManifest;
    return manifest;
  }

  private async getExampleManifests(): Promise<EntityManifest[]> {
    const manifest = await this.getManifest('ResourceRequest');
    return manifest ? [manifest] : [];
  }

  private buildContextPrompt(manifests: EntityManifest[]): string {
    if (manifests.length === 0) {
      return '';
    }

    let prompt = '## Example Manifests\n\n';
    for (const m of manifests) {
      prompt += `### ${m.entity}\n\`\`\`yaml\n${yaml.dump(m)}\`\`\`\n\n`;
    }
    return prompt;
  }
}
