import { describe, it, expect } from 'vitest';
import { MigrationGenerator } from '../../../src/generation/generators/migration-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('MigrationGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new MigrationGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate CREATE TABLE statement', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
      ],
      capabilities: [],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('CREATE TABLE incidents (');
    expect(sql).toContain('title VARCHAR(255) NOT NULL');
    expect(sql).toContain('description TEXT');
  });

  it('should generate state column for lifecycle entities', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['new', 'assigned', 'closed'],
        initial: 'new',
        transitions: [
          { from: 'new', to: 'assigned' },
        ],
      },
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('state VARCHAR(50) NOT NULL DEFAULT \'new\'');
    expect(sql).toContain("CHECK (state IN ('new', 'assigned', 'closed'))");
  });

  it('should generate assignment columns for assignable entities', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [
        { capability: 'assignment', binding: 'always' },
      ],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('assigned_to UUID');
    expect(sql).toContain('assigned_at TIMESTAMP');
    expect(sql).toContain('assigned_by UUID');
  });

  it('should generate foreign key constraints for reference fields', () => {
    const manifest: EntityManifest = {
      entity: 'DocumentVersion',
      namespace: 'test',
      fields: [
        { name: 'document_ref', type: 'reference', target: 'Document', required: true },
        { name: 'version_number', type: 'integer', required: true },
        { name: 'content', type: 'text', required: true },
      ],
      capabilities: [],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('document_ref UUID NOT NULL');
    expect(sql).toContain('FOREIGN KEY (document_ref) REFERENCES documents(id)');
  });

  it('should generate foreign key constraints for user_reference fields', () => {
    const manifest: EntityManifest = {
      entity: 'Responder',
      namespace: 'test',
      fields: [
        { name: 'user_id', type: 'user_reference', target: 'User', required: true },
        { name: 'name', type: 'string', required: true },
      ],
      capabilities: [],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('user_id UUID NOT NULL');
    expect(sql).toContain('FOREIGN KEY (user_id) REFERENCES users(id)');
  });

  it('should handle reference fields without target', () => {
    const manifest: EntityManifest = {
      entity: 'Task',
      namespace: 'test',
      fields: [
        { name: 'reference_id', type: 'reference', required: false },
        { name: 'title', type: 'string', required: true },
      ],
      capabilities: [],
    };

    const generator = new MigrationGenerator([manifest]);
    const sql = generator.generate();

    expect(sql).toContain('reference_id UUID');
    expect(sql).not.toContain('FOREIGN KEY');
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

    const generator = new MigrationGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('create_incidents.sql');
    expect(files[0].content).toContain('CREATE TABLE incidents (');
    expect(files[1].filename).toBe('create_locations.sql');
    expect(files[1].content).toContain('CREATE TABLE locations (');
  });
});
