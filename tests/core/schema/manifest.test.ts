import { describe, it, expect } from 'vitest';
import { validateManifest, EntityManifestSchema } from '../../../src/core/schema/manifest.js';

describe('Manifest Schema', () => {
  const validManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
      {
        capability: 'escalation',
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15 },
      },
    ],
    lifecycle: {
      states: ['draft', 'submitted', 'assigned'],
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'submitted', requires: ['title'] },
      ],
    },
  };

  it('validates a correct manifest', () => {
    const result = validateManifest(validManifest);
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.entity).toBe('ResourceRequest');
  });

  it('sets default version if not provided', () => {
    const result = validateManifest(validManifest);
    expect(result.data?.version).toBe('1.0.0');
  });

  it('rejects manifest without entity name', () => {
    const invalid = { ...validManifest, entity: undefined };
    const result = validateManifest(invalid);
    expect(result.success).toBe(false);
  });

  it('rejects manifest with invalid field type', () => {
    const invalid = {
      ...validManifest,
      fields: [{ name: 'bad', type: 'invalid_type' }],
    };
    const result = validateManifest(invalid);
    expect(result.success).toBe(false);
  });

  it('rejects manifest with invalid binding type', () => {
    const invalid = {
      ...validManifest,
      capabilities: [{ capability: 'test', binding: 'invalid' }],
    };
    const result = validateManifest(invalid);
    expect(result.success).toBe(false);
  });

  it('accepts all valid condition operators', () => {
    const operators = ['==', '!=', '>', '<', '>=', '<=', 'in', 'not_in', 'is_null', 'is_not_null'];

    for (const op of operators) {
      const manifest = {
        ...validManifest,
        capabilities: [
          {
            capability: 'test',
            binding: 'conditional',
            when: { field: 'status', operator: op, value: 'active' },
          },
        ],
      };
      const result = validateManifest(manifest);
      expect(result.success).toBe(true);
    }
  });
});
