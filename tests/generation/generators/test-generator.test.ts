import { describe, it, expect } from 'vitest';
import { TestGenerator } from '../../../src/generation/generators/test-generator.js';
import type { EntityManifest } from '../../../src/generation/types/manifest.js';

describe('TestGenerator', () => {
  const mockManifest: EntityManifest = {
    entity: 'Incident',
    namespace: 'emergency',
    version: '1.0.0',
    description: 'Emergency incident tracking',
    fields: [
      { name: 'title', type: 'string', nullable: false },
      { name: 'status', type: 'enum', values: ['open', 'closed'], nullable: false },
    ],
    capabilities: [{ capability: 'audit' }],
  };

  describe('unit API tests', () => {
    it('should generate unit API tests with path api/tests/unit/{entity}.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      // Find the unit API test file
      const unitApiTest = files.find(f => f.filename.includes('unit') && f.filename.includes('api'));

      expect(unitApiTest).toBeDefined();
      expect(unitApiTest?.filename).toBe('api/tests/unit/incident.test.ts');
    });

    it('should generate unit API test content with mocked repositories', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const unitApiTest = files.find(f => f.filename === 'api/tests/unit/incident.test.ts');

      expect(unitApiTest).toBeDefined();
      expect(unitApiTest?.content).toContain('vi.mock');
      expect(unitApiTest?.content).toContain('repositories');
      expect(unitApiTest?.content).toContain('describe(\'Incident API (Unit)\'');
    });

    it('should use co-located import paths for routes, schemas, and factories', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const unitApiTest = files.find(f => f.filename === 'api/tests/unit/incident.test.ts');

      expect(unitApiTest).toBeDefined();
      // Check for co-located relative imports (with .js extension for ES modules)
      expect(unitApiTest?.content).toContain("from '../../routes/incidents.js'");
      expect(unitApiTest?.content).toContain("from '../../schemas/Incident.js'");
      expect(unitApiTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory.js'");
    });
  });

  describe('integration API tests', () => {
    it('should generate integration API tests with path api/tests/integration/{entity}.integration.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      // Find the integration API test file (filter out repository tests)
      const integrationApiTest = files.find(f =>
        f.filename.includes('integration') &&
        f.filename.includes('api') &&
        !f.filename.includes('Repository')
      );

      expect(integrationApiTest).toBeDefined();
      expect(integrationApiTest?.filename).toBe('api/tests/integration/incident.integration.test.ts');
    });

    it('should use co-located import paths for routes and shared helpers', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const integrationApiTest = files.find(f =>
        f.filename === 'api/tests/integration/incident.integration.test.ts'
      );

      expect(integrationApiTest).toBeDefined();
      // Check for co-located relative imports (with .ts extension for runtime files)
      // Path: generated/api/tests/integration/*.test.ts -> ../../../../runtime/server.ts
      expect(integrationApiTest?.content).toContain("from '../../../../runtime/server");
      expect(integrationApiTest?.content).toContain("from '../../../tests-shared/helpers/database");
      expect(integrationApiTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory.js'");
    });
  });

  describe('repository integration tests', () => {
    it('should generate repository tests with path api/tests/integration/{Entity}Repository.integration.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      // Find the repository test file
      const repositoryTest = files.find(f =>
        f.filename.includes('Repository') &&
        f.filename.includes('integration')
      );

      expect(repositoryTest).toBeDefined();
      expect(repositoryTest?.filename).toBe('api/tests/integration/IncidentRepository.integration.test.ts');
    });

    it('should use co-located import paths for repositories, database helpers, and factories', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const repositoryTest = files.find(f =>
        f.filename === 'api/tests/integration/IncidentRepository.integration.test.ts'
      );

      expect(repositoryTest).toBeDefined();
      // Check for co-located relative imports (with .js extension for ES modules)
      expect(repositoryTest?.content).toContain("from '../../repositories/IncidentRepository'");
      expect(repositoryTest?.content).toContain("from '../../../tests-shared/helpers/database'");
      expect(repositoryTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory.js'");
    });
  });

  describe('factories', () => {
    it('should generate factory files in tests-shared/factories/ directory', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const factoryFile = files.find(f => f.filename.includes('Factory.ts'));

      expect(factoryFile).toBeDefined();
      expect(factoryFile?.filename).toBe('tests-shared/factories/incidentFactory.ts');
    });
  });

  describe('helper files', () => {
    it('should generate database helper in tests-shared/helpers/ directory', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const databaseHelper = files.find(f => f.filename.includes('database.ts'));

      expect(databaseHelper).toBeDefined();
      expect(databaseHelper?.filename).toBe('tests-shared/helpers/database.ts');
    });

    it('should generate global setup in tests-shared/ directory', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const globalSetup = files.find(f => f.filename.includes('global-setup.ts'));

      expect(globalSetup).toBeDefined();
      expect(globalSetup?.filename).toBe('tests-shared/global-setup.ts');
    });
  });

  describe('UI unit tests', () => {
    it('should generate UI List test with path web/tests/unit/{entity}List.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiListTest = files.find(f =>
        f.filename.includes('web/tests/unit') &&
        f.filename.includes('List.test.ts')
      );

      expect(uiListTest).toBeDefined();
      expect(uiListTest?.filename).toBe('web/tests/unit/incidentList.test.ts');
    });

    it('should generate UI Form test with path web/tests/unit/{entity}Form.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiFormTest = files.find(f =>
        f.filename.includes('web/tests/unit') &&
        f.filename.includes('Form.test.ts')
      );

      expect(uiFormTest).toBeDefined();
      expect(uiFormTest?.filename).toBe('web/tests/unit/incidentForm.test.ts');
    });

    it('should generate UI Detail test with path web/tests/unit/{entity}Detail.test.ts', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiDetailTest = files.find(f =>
        f.filename.includes('web/tests/unit') &&
        f.filename.includes('Detail.test.ts')
      );

      expect(uiDetailTest).toBeDefined();
      expect(uiDetailTest?.filename).toBe('web/tests/unit/incidentDetail.test.ts');
    });

    it('should use co-located import paths in UI List test', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiListTest = files.find(f => f.filename === 'web/tests/unit/incidentList.test.ts');

      expect(uiListTest).toBeDefined();
      // Check for co-located relative imports (with .js extension for ES modules)
      expect(uiListTest?.content).toContain("from '../../components/incidents/IncidentList.vue'");
      expect(uiListTest?.content).toContain("vi.mock('../../composables/useIncidents'");
      expect(uiListTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory.js'");
    });

    it('should use co-located import paths in UI Form test', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiFormTest = files.find(f => f.filename === 'web/tests/unit/incidentForm.test.ts');

      expect(uiFormTest).toBeDefined();
      // Check for co-located relative imports
      expect(uiFormTest?.content).toContain("from '../../components/incidents/IncidentForm.vue'");
      expect(uiFormTest?.content).toContain("vi.mock('../../composables/useIncidents'");
    });

    it('should use co-located import paths in UI Detail test', () => {
      const generator = new TestGenerator([mockManifest], 'test-app');
      const files = generator.generateFiles();

      const uiDetailTest = files.find(f => f.filename === 'web/tests/unit/incidentDetail.test.ts');

      expect(uiDetailTest).toBeDefined();
      // Check for co-located relative imports (with .js extension for ES modules)
      expect(uiDetailTest?.content).toContain("from '../../components/incidents/IncidentDetail.vue'");
      expect(uiDetailTest?.content).toContain("vi.mock('../../composables/useIncidents'");
      expect(uiDetailTest?.content).toContain("from '../../../tests-shared/factories/incidentFactory.js'");
    });
  });
});
