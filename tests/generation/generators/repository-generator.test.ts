import { describe, it, expect } from 'vitest';
import { RepositoryGenerator } from '../../../src/generation/generators/repository-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('RepositoryGenerator', () => {
  it('should generate repository class with basic CRUD methods', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Emergency incident tracking',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new RepositoryGenerator([manifest], 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('IncidentRepository.ts');
    expect(output['IncidentRepository.ts']).toContain('export class IncidentRepository');
    expect(output['IncidentRepository.ts']).toContain('async create(');
    expect(output['IncidentRepository.ts']).toContain('async findAll(');
    expect(output['IncidentRepository.ts']).toContain('async findById(');
    expect(output['IncidentRepository.ts']).toContain('async update(');
    expect(output['IncidentRepository.ts']).toContain('async delete(');
  });

  it('should generate lifecycle methods when lifecycle capability present', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Emergency incident tracking',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['new', 'assigned', 'closed'],
        initial: 'new',
        transitions: [
          { from: 'new', to: 'assigned', label: 'Assign' },
        ],
      },
    };

    const generator = new RepositoryGenerator([manifest], 'emergency-mgmt');
    const output = generator.generate();

    expect(output['IncidentRepository.ts']).toContain('async findByState(');
    expect(output['IncidentRepository.ts']).toContain('async transitionState(');
  });
});
