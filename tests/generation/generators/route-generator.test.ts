import { describe, it, expect } from 'vitest';
import { RouteGenerator } from '../../../src/generation/generators/route-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('RouteGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new RouteGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate basic router structure', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new RouteGenerator([manifest]);
    const code = generator.generate();

    expect(code).toContain('import { Router }');
    expect(code).toContain('export const router = Router()');
  });

  it('should generate CRUD routes', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new RouteGenerator([manifest]);
    const code = generator.generate();

    // Check for 5 CRUD routes
    expect(code).toContain("router.get('/incidents'");  // List
    expect(code).toContain("router.post('/incidents'"); // Create
    expect(code).toContain("router.get('/incidents/:id'");    // Read
    expect(code).toContain("router.patch('/incidents/:id'");  // Update
    expect(code).toContain("router.delete('/incidents/:id'"); // Delete
  });

  it('should generate lifecycle transition routes', () => {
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

    const generator = new RouteGenerator([manifest]);
    const code = generator.generate();

    // Check for lifecycle transition routes
    expect(code).toContain("router.post('/incidents/:id/transitions/assign'");
    expect(code).toContain("router.post('/incidents/:id/transitions/close'");
  });

  it('should generate capability routes', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [
        { capability: 'audit', binding: 'always' },
        { capability: 'assignment', binding: 'always' },
      ],
    };

    const generator = new RouteGenerator([manifest]);
    const code = generator.generate();

    // Check for capability routes
    expect(code).toContain("router.get('/incidents/:id/audit'");
    expect(code).toContain("router.post('/incidents/:id/assign'");
    expect(code).toContain("router.get('/incidents/:id/assignment-history'");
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

    const generator = new RouteGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('incidents.ts');
    expect(files[0].content).toContain("incidentRouter.get('/incidents'");
    expect(files[0].content).toContain('export const incidentRouter = Router()');
    expect(files[1].filename).toBe('locations.ts');
    expect(files[1].content).toContain("locationRouter.get('/locations'");
    expect(files[1].content).toContain('export const locationRouter = Router()');
  });

  it('should generate full CRUD implementation with hooks', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'emergency',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new RouteGenerator([manifest]);
    const files = generator.generateFiles();

    expect(files[0].content).toContain('await hooks.incidents.beforeCreate');
    expect(files[0].content).toContain('await repositories.incident.create');
    expect(files[0].content).toContain('await hooks.incidents.afterCreate');
    expect(files[0].content).toContain('repositories.incident.findAll');
    expect(files[0].content).toContain('repositories.incident.findById');
    expect(files[0].content).toContain('repositories.incident.update');
    expect(files[0].content).toContain('repositories.incident.delete');
  });
});
