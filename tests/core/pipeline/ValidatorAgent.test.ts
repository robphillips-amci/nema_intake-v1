import { describe, it, expect } from 'vitest';
import { ValidatorAgent } from '../../../src/core/pipeline/agents/ValidatorAgent.js';
import type { AIR } from '../../../src/core/air/types.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('ValidatorAgent', () => {
  const validator = new ValidatorAgent(
    async () => ['ResourceRequest', 'Jurisdiction'],
    async () => null
  );

  describe('Intent Validation', () => {
    it('should reject destructive patterns', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Delete all data' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_destructive_patterns')?.passed
      ).toBe(false);
    });

    it('should reject privilege escalation', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create admin entity' },
        entity: {
          name: 'AdminPanel',
          namespace: 'test',
          description: 'Admin panel',
          fields: [{ name: 'title', type: 'string', description: 'Title', required: true }],
          capabilities: [
            { capability: 'admin', binding: 'always', reasoning: 'Need admin access' },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_privilege_escalation')?.passed
      ).toBe(false);
    });

    it('should warn on sensitive data fields', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create user' },
        entity: {
          name: 'UserProfile',
          namespace: 'test',
          description: 'User profile',
          fields: [
            { name: 'name', type: 'string', description: 'Name', required: true },
            { name: 'password_hash', type: 'string', description: 'Password', required: true },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      // Should have warning but still be valid (warning != error)
      const sensitiveCheck = result.checks.find(
        (c) => c.name === 'no_sensitive_data_exposure'
      );
      expect(sensitiveCheck?.passed).toBe(false);
      expect(sensitiveCheck?.severity).toBe('warning');
    });

    it('should reject invalid entity names', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'invalid-name',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'entity_name_valid')?.passed
      ).toBe(false);
    });

    it('should reject reserved entity names', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create system' },
        entity: {
          name: 'System',
          namespace: 'test',
          description: 'System entity',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'entity_name_valid')?.message
      ).toContain('reserved');
    });

    it('should reject invalid field names', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'BadFieldName', type: 'string', description: 'Bad', required: true },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'field_names_valid')?.passed
      ).toBe(false);
    });

    it('should validate references exist', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
            {
              name: 'fake_ref',
              type: 'reference',
              description: 'Ref',
              required: false,
              references: 'NonExistent',
            },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'references_exist')?.passed
      ).toBe(false);
    });

    it('should reject disallowed capabilities', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
          capabilities: [
            { capability: 'custom_capability', binding: 'always', reasoning: 'Need it' },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'capabilities_allowed')?.passed
      ).toBe(false);
    });

    it('should check lifecycle coherence', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
          lifecycle: {
            states: ['draft', 'active', 'closed'],
            initial: 'nonexistent', // Invalid!
            transitions: [{ from: 'draft', to: 'active' }],
          },
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'lifecycle_coherence')?.message
      ).toContain('Initial state');
    });

    it('should detect unreachable states', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create test' },
        entity: {
          name: 'Test',
          namespace: 'test',
          description: 'Test',
          fields: [
            { name: 'title', type: 'string', description: 'Title', required: true },
          ],
          lifecycle: {
            states: ['draft', 'active', 'orphan'],
            initial: 'draft',
            transitions: [{ from: 'draft', to: 'active' }], // 'orphan' is unreachable
          },
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'Test',
      };

      const result = await validator.validateIntent(air);

      const lifecycleCheck = result.checks.find(
        (c) => c.name === 'lifecycle_coherence'
      );
      expect(lifecycleCheck?.message).toContain('Unreachable');
      expect(lifecycleCheck?.severity).toBe('warning');
    });

    it('should accept valid AIR', async () => {
      const air: AIR = {
        version: '1.0',
        intent: { action: 'create_entity', description: 'Create shelter tracker' },
        entity: {
          name: 'ShelterCapacity',
          namespace: 'emergency',
          description: 'Tracks shelter capacity',
          fields: [
            { name: 'name', type: 'string', description: 'Shelter name', required: true },
            { name: 'beds', type: 'integer', description: 'Bed count', required: true },
          ],
          lifecycle: {
            states: ['draft', 'active'],
            initial: 'draft',
            transitions: [{ from: 'draft', to: 'active' }],
          },
          capabilities: [
            { capability: 'audit', binding: 'always', reasoning: 'Track changes' },
          ],
        },
        requestedBy: 'user',
        requestedAt: new Date().toISOString(),
        reasoning: 'User requested shelter tracking',
      };

      const result = await validator.validateIntent(air);

      expect(result.valid).toBe(true);
    });
  });

  describe('Manifest Validation', () => {
    it('should pass for manifest without lifecycle (lifecycle is optional)', async () => {
      const manifest = {
        entity: 'Test',
        fields: [],
        // lifecycle is optional - only needed for process-driven entities
      } as any;

      const result = await validator.validateManifest(manifest);

      // Should pass because lifecycle is optional
      expect(
        result.checks.find((c) => c.name === 'manifest_schema')?.passed
      ).toBe(true);
    });

    it('should check field types are valid', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          { name: 'title', type: 'invalid_type' as any, description: 'Title', required: true },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'field_types_valid')?.passed
      ).toBe(false);
    });

    it('should check enums have values', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          { name: 'status', type: 'enum', description: 'Status', required: true },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'enums_have_values')?.passed
      ).toBe(false);
    });

    it('should detect duplicate field names', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          { name: 'title', type: 'string', description: 'Title', required: true },
          { name: 'title', type: 'string', description: 'Duplicate', required: false },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_field_name_collisions')?.passed
      ).toBe(false);
    });

    it('should detect SQL injection risks in field names', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          { name: "title'; DROP TABLE", type: 'string', description: 'Bad', required: true },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_sql_injection_risks')?.passed
      ).toBe(false);
    });

    it('should detect code in default values', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          {
            name: 'script',
            type: 'string',
            description: 'Script',
            required: false,
            default: '() => alert("xss")',
          },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_code_in_defaults')?.passed
      ).toBe(false);
    });

    it('should require conflict resolution for known conflicts', async () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        fields: [
          { name: 'title', type: 'string', description: 'Title', required: true },
        ],
        lifecycle: { states: ['draft'], initial: 'draft', transitions: [] },
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        // Missing conflict_resolutions
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(
        result.checks.find((c) => c.name === 'no_capability_conflicts')?.message
      ).toContain('conflict resolution');
    });

    it('should accept valid manifest', async () => {
      const manifest: EntityManifest = {
        entity: 'ShelterCapacity',
        fields: [
          { name: 'name', type: 'string', description: 'Name', required: true },
          { name: 'beds', type: 'integer', description: 'Beds', required: true },
          {
            name: 'status',
            type: 'enum',
            description: 'Status',
            required: true,
            values: ['open', 'closed'],
          },
        ],
        lifecycle: {
          states: ['draft', 'active'],
          initial: 'draft',
          transitions: [{ from: 'draft', to: 'active' }],
        },
        capabilities: [{ capability: 'audit', binding: 'always' }],
      };

      const result = await validator.validateManifest(manifest);

      expect(result.valid).toBe(true);
    });
  });
});
