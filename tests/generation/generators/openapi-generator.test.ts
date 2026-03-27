import { describe, it, expect } from 'vitest';
import { OpenAPIGenerator } from '../../../src/generation/generators/openapi-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';
import type { FieldDefinition } from '../../../src/core/schema/manifest.js';

describe('OpenAPIGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new OpenAPIGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate basic OpenAPI structure', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    expect(spec.openapi).toBe('3.1.0');
    expect(spec.info.title).toBeDefined();
    expect(spec.paths).toBeDefined();
    expect(spec.components).toBeDefined();
  });
});

describe('base schemas', () => {
  it('should generate BaseEntity schema', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    const baseEntity = spec.components.schemas.BaseEntity;
    expect(baseEntity).toBeDefined();
    expect(baseEntity.properties.id).toBeDefined();
    expect(baseEntity.properties.created_at).toBeDefined();
    expect(baseEntity.properties.updated_at).toBeDefined();
  });

  it('should generate AuditableEntity schema', () => {
    const generator = new OpenAPIGenerator([]);
    const spec = generator.generate();

    const auditable = spec.components.schemas.AuditableEntity;
    expect(auditable.allOf).toBeDefined();
    expect(auditable.allOf[0].$ref).toBe('#/components/schemas/BaseEntity');
  });
});

describe('field type mapping', () => {
  it('should map string field to OpenAPI string', () => {
    const manifest: EntityManifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();
    const testSchema = spec.components.schemas.Test;

    expect(testSchema.allOf[1].properties.title.type).toBe('string');
  });

  it('should map enum field to OpenAPI enum', () => {
    const manifest: EntityManifest = {
      entity: 'Test',
      namespace: 'test',
      fields: [
        { name: 'status', type: 'enum', values: ['draft', 'published'], required: true }
      ],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();
    const testSchema = spec.components.schemas.Test;

    expect(testSchema.allOf[1].properties.status.enum).toEqual(['draft', 'published']);
  });
});

describe('CRUD pattern generation', () => {
  it('should generate 5 CRUD endpoints for entity', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents']).toBeDefined();
    expect(spec.paths['/incidents'].get).toBeDefined();  // List
    expect(spec.paths['/incidents'].post).toBeDefined(); // Create
    expect(spec.paths['/incidents/{id}']).toBeDefined();
    expect(spec.paths['/incidents/{id}'].get).toBeDefined();    // Read
    expect(spec.paths['/incidents/{id}'].patch).toBeDefined();  // Update
    expect(spec.paths['/incidents/{id}'].delete).toBeDefined(); // Delete
  });
});

describe('lifecycle pattern generation', () => {
  it('should generate transition endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['new', 'assigned', 'closed'],
        initial: 'new',
        transitions: [
          { from: 'new', to: 'assigned', requires: ['assigned_to'] },
          { from: 'assigned', to: 'closed' },
        ],
      },
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/transitions/assign']).toBeDefined();
    expect(spec.paths['/incidents/{id}/transitions/close']).toBeDefined();
  });
});

describe('audit capability pattern', () => {
  it('should generate audit endpoint', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'audit', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/audit']).toBeDefined();
    expect(spec.paths['/incidents/{id}/audit'].get).toBeDefined();
  });
});

describe('assignment capability pattern', () => {
  it('should generate assignment endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'assignment', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/assign']).toBeDefined();
    expect(spec.paths['/incidents/{id}/assignment-history']).toBeDefined();
  });
});

describe('escalation capability pattern', () => {
  it('should generate escalation endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'escalation', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/escalations']).toBeDefined();
    expect(spec.paths['/incidents/{id}/escalate']).toBeDefined();
  });
});

describe('approval capability pattern', () => {
  it('should generate approval endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Document',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'approval', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/documents/{id}/approvals']).toBeDefined();
    expect(spec.paths['/documents/{id}/approvals'].get).toBeDefined();
    expect(spec.paths['/documents/{id}/approvals'].post).toBeDefined();
  });
});

describe('sla capability pattern', () => {
  it('should generate SLA status endpoint', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'sla', binding: 'always' }],
    };

    const generator = new OpenAPIGenerator([manifest]);
    const spec = generator.generate();

    expect(spec.paths['/incidents/{id}/sla-status']).toBeDefined();
  });
});

describe('per-entity file generation', () => {
  it('should generate separate files per entity', () => {
    const manifests: EntityManifest[] = [
      {
        entity: 'Incident',
        namespace: 'emergency',
        fields: [{ name: 'title', type: 'string', required: true }],
        capabilities: [],
      },
      {
        entity: 'Location',
        namespace: 'emergency',
        fields: [{ name: 'name', type: 'string', required: true }],
        capabilities: [],
      },
    ];

    const generator = new OpenAPIGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('incidents.yaml');
    expect(files[0].content).toContain('/incidents');
    expect(files[1].filename).toBe('locations.yaml');
    expect(files[1].content).toContain('/locations');
  });
});
