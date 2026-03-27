import { describe, it, expect } from 'vitest';
import { SchemaGenerator } from '../../../src/generation/generators/schema-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('SchemaGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new SchemaGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate basic Zod schema structure', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new SchemaGenerator([manifest]);
    const code = generator.generate();

    expect(code).toContain('import { z } from \'zod\'');
    expect(code).toContain('export const IncidentSchema = z.object({');
    expect(code).toContain('title: z.string()');
  });

  it('should generate enum schemas', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new SchemaGenerator([manifest]);
    const code = generator.generate();

    expect(code).toContain('severity: z.enum([\'low\', \'medium\', \'high\'])');
  });

  it('should generate UpdateSchema with all fields optional', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new SchemaGenerator([manifest]);
    const code = generator.generate();

    expect(code).toContain('export const UpdateIncidentSchema = z.object({');
    expect(code).toContain('.partial()');
    expect(code).toContain('export type UpdateIncident = z.infer<typeof UpdateIncidentSchema>');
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

    const generator = new SchemaGenerator(manifests);
    const files = generator.generateFiles();

    expect(files).toHaveLength(2);
    expect(files[0].filename).toBe('Incident.ts');
    expect(files[0].content).toContain('export const IncidentSchema = z.object({');
    expect(files[0].content).toContain('export type Incident = z.infer<typeof IncidentSchema>');
    expect(files[1].filename).toBe('Location.ts');
    expect(files[1].content).toContain('export const LocationSchema = z.object({');
    expect(files[1].content).toContain('export type Location = z.infer<typeof LocationSchema>');
  });
});
