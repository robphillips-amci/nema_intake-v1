import { describe, it, expect } from 'vitest';
import { RuntimeGenerator } from '../../../src/generation/generators/runtime-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('RuntimeGenerator', () => {
  const manifests: EntityManifest[] = [
    {
      entity: 'Incident',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    },
    {
      entity: 'Location',
      namespace: 'emergency',
      version: '1.0.0',
      description: 'Test',
      fields: [{ name: 'name', type: 'string', required: true }],
      capabilities: [],
    },
  ];

  it('should generate server.ts with all router imports', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('server.ts');
    expect(output['server.ts']).toContain('import { incidentRouter }');
    expect(output['server.ts']).toContain('import { locationRouter }');
    expect(output['server.ts']).toContain('app.use(\'/api\', incidentRouter)');
    expect(output['server.ts']).toContain('app.use(\'/api\', locationRouter)');
  });

  it('should generate hooks.ts with hook imports', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).toHaveProperty('hooks.ts');
    expect(output['hooks.ts']).toContain('import * as incidentHooks');
    expect(output['hooks.ts']).toContain('import * as locationHooks');
    expect(output['hooks.ts']).toContain('incidents: incidentHooks');
    expect(output['hooks.ts']).toContain('locations: locationHooks');
  });

  it('should not generate migrate.ts (handled by BootstrapGenerator)', () => {
    const generator = new RuntimeGenerator(manifests, 'emergency-mgmt');
    const output = generator.generate();

    expect(output).not.toHaveProperty('migrate.ts');
  });
});
