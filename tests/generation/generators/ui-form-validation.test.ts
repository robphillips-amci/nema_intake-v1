import { describe, it, expect } from 'vitest';
import { UIGenerator } from '../../../src/generation/generators/ui-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('UI Form Component - Update Request Validation', () => {
  const manifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'test',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      { name: 'description', type: 'text', required: false },
    ],
    capabilities: [{ capability: 'audit', binding: 'always' }],
  };

  it('should filter out system fields when updating', () => {
    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile).toBeDefined();

    // Should have system fields Set
    expect(formFile?.content).toContain("const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at'");

    // Should have user-editable system fields Set
    expect(formFile?.content).toContain("const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version'])");

    // Should filter before updating using Set.has()
    expect(formFile?.content).toContain('if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key))');

    // Should create filtered updateData object
    expect(formFile?.content).toContain('const updateData: UpdateIncidentRequest = {}');
  });

  it('should not filter fields when creating', () => {
    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile).toBeDefined();
    
    // Create should use formData directly without filtering
    expect(formFile?.content).toContain('await create(formData)');
  });

  it('should exclude audit fields from update payload except version', () => {
    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    const systemFieldsList = [
      'id',
      'created_at',
      'updated_at',
      'created_by',
      'updated_by',
      'deleted_at',
      'state'
    ];

    for (const field of systemFieldsList) {
      expect(formFile?.content).toContain(`'${field}'`);
    }

    // version should be in USER_EDITABLE_SYSTEM_FIELDS Set (not in SYSTEM_FIELDS)
    const systemFieldsMatch = formFile?.content.match(/const SYSTEM_FIELDS = new Set\(\[(.*?)\]\)/s);
    expect(systemFieldsMatch).toBeDefined();
    expect(systemFieldsMatch![1]).not.toContain("'version'");

    // version should be explicitly in USER_EDITABLE_SYSTEM_FIELDS
    expect(formFile?.content).toContain("const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version'])");
  });

  it('should allow user-editable fields in update payload', () => {
    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile).toBeDefined();

    // Should copy non-system fields to updateData with improved type safety
    expect(formFile?.content).toContain('updateData[key as keyof UpdateIncidentRequest] = (formData as any)[key]');
  });

  it('should make all request type fields optional for forms', () => {
    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const typesFile = files.find(f => f.filename.includes('api-types.ts'));

    expect(typesFile).toBeDefined();
    
    // All fields should be optional in CreateRequest
    expect(typesFile?.content).toMatch(/title\?: string/);
    expect(typesFile?.content).toMatch(/severity\?: 'low' \| 'medium' \| 'high'/);
    expect(typesFile?.content).toMatch(/description\?: string/);
    
    // All fields should be optional in UpdateRequest
    const updateRequestMatch = typesFile?.content.match(/export interface UpdateIncidentRequest \{[\s\S]*?\}/);
    expect(updateRequestMatch).toBeDefined();
    expect(updateRequestMatch![0]).toContain('title?');
    expect(updateRequestMatch![0]).toContain('severity?');
  });
});
