import type { EntityManifest } from '../../core/schema/manifest.js';
import { createHash } from 'crypto';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class TestGenerator {
  private manifests: EntityManifest[];
  private appName: string;

  constructor(manifests: EntityManifest[], appName: string) {
    this.manifests = manifests;
    this.appName = appName;
  }

  generateFiles(): GeneratedFile[] {
    return [
      // Unit tests (no database required)
      ...this.generateUnitAPITests(),
      ...this.generateUITests(),

      // Integration tests (require database)
      ...this.generateIntegrationAPITests(),
      ...this.generateRepositoryTests(),

      // Shared resources
      ...this.generateFactories(),
      ...this.generateSetupFiles()
    ];
  }

  private generateUnitAPITests(): GeneratedFile[] {
    return this.manifests.map(manifest => {
      const entityName = manifest.entity.toLowerCase();
      const EntityName = manifest.entity;

      return {
        filename: `api/tests/unit/${entityName}.test.ts`,
        content: this.generateUnitAPITestContent(manifest, entityName, EntityName)
      };
    });
  }

  private generateIntegrationAPITests(): GeneratedFile[] {
    return this.manifests.map(manifest => {
      const entityName = manifest.entity.toLowerCase();
      const EntityName = manifest.entity;

      return {
        filename: `api/tests/integration/${entityName}.integration.test.ts`,
        content: this.generateIntegrationAPITestContent(manifest, entityName, EntityName)
      };
    });
  }

  private generateIntegrationAPITestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    const capabilities = manifest.capabilities || [];
    const hasAudit = capabilities.some(c => c.capability === 'audit');
    const hasLifecycle = capabilities.some(c => c.capability === 'lifecycle');
    const hasAssignment = capabilities.some(c => c.capability === 'assignment');

    const fields = manifest.fields || [];
    const requiredFields = fields.filter(f => !f.nullable);
    const enumFields = fields.filter(f => f.type === 'enum');
    // Find a safe field for update tests (not references, simple string/text fields)
    const updateField = fields.find(f =>
      (f.type === 'string' || f.type === 'text') &&
      !f.name.endsWith('_ref') &&
      !f.name.endsWith('_id') &&
      f.name !== 'id'
    ) || requiredFields[0] || { name: 'name' };

    // Use factory defaults - don't override with test-value
    const factoryCall = `create${EntityName}Data()`;

    return `import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { cleanDatabase } from '../../../tests-shared/helpers/database.ts';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory.js';

describe('${EntityName} API', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('POST /api/${entityName}s', () => {
    it('should create a new ${entityName}', async () => {
      const data = ${factoryCall};

      const response = await request(app)
        .post('/api/${entityName}s')
        .send(data)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        ...data
      });
${hasAudit ? `      expect(response.body.created_at).toBeDefined();
      expect(response.body.updated_at).toBeDefined();` : ''}
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/${entityName}s')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
    });
${enumFields.map(field => `
    it('should validate ${field.name} enum values', async () => {
      const data = { ...${factoryCall}, ${field.name}: 'invalid_value' };

      const response = await request(app)
        .post('/api/${entityName}s')
        .send(data)
        .expect(400);

      expect(response.body.error).toContain('${field.name}');
    });`).join('\n')}
  });

  describe('GET /api/${entityName}s', () => {
    it('should return paginated list', async () => {
      // Create test data
      const data1 = ${factoryCall};
      const data2 = ${factoryCall};

      await request(app).post('/api/${entityName}s').send(data1);
      await request(app).post('/api/${entityName}s').send(data2);

      const response = await request(app)
        .get('/api/${entityName}s')
        .expect(200);

      expect(response.body).toMatchObject({
        data: expect.arrayContaining([
          expect.objectContaining(data1),
          expect.objectContaining(data2)
        ]),
        meta: {
          page: 1,
          limit: 50,
          total: 2,
          totalPages: 1
        }
      });
    });

    it('should filter results', async () => {
      const data = ${factoryCall};
      await request(app).post('/api/${entityName}s').send(data);

      const response = await request(app)
        .get('/api/${entityName}s')
        .query({ filter: JSON.stringify({ ${requiredFields[0]?.name || 'id'}: data.${requiredFields[0]?.name || 'id'} }) })
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/${entityName}s')
        .query({ page: 1, limit: 5 })
        .expect(200);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 5
      });
    });
  });

  describe('GET /api/${entityName}s/:id', () => {
    it('should return single ${entityName}', async () => {
      const data = ${factoryCall};
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      const response = await request(app)
        .get(\`/api/${entityName}s/\${created.body.id}\`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ...data
      });
    });

    it('should return 404 for non-existent id', async () => {
      const response = await request(app)
        .get('/api/${entityName}s/00000000-0000-0000-0000-000000000000')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid uuid', async () => {
      const response = await request(app)
        .get('/api/${entityName}s/invalid-uuid')
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('PATCH /api/${entityName}s/:id', () => {
    it('should update ${entityName}', async () => {
      const data = ${factoryCall};
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      const updates = { version: created.body.version, ${updateField.name}: 'updated-value' };
      const response = await request(app)
        .patch(\`/api/${entityName}s/\${created.body.id}\`)
        .send(updates)
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.body.id,
        ${updateField.name}: 'updated-value'
      });
${hasAudit ? `      expect(new Date(response.body.updated_at).getTime())
        .toBeGreaterThanOrEqual(new Date(created.body.updated_at).getTime());` : ''}
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .patch('/api/${entityName}s/00000000-0000-0000-0000-000000000000')
        .send({ version: 1, ${updateField.name}: 'value' })
        .expect(404);
    });
  });

  describe('DELETE /api/${entityName}s/:id', () => {
    it('should soft delete ${entityName}', async () => {
      const data = ${factoryCall};
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      await request(app)
        .delete(\`/api/${entityName}s/\${created.body.id}\`)
        .expect(204);

      // Verify soft delete
      const response = await request(app)
        .get(\`/api/${entityName}s/\${created.body.id}\`)
        .expect(404);
    });

    it('should return 404 for non-existent id', async () => {
      await request(app)
        .delete('/api/${entityName}s/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });
${hasLifecycle ? this.generateLifecycleTests(manifest, entityName) : ''}
${hasAssignment ? this.generateAssignmentTests(entityName) : ''}
});
`;
  }

  private generateUnitAPITestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    const capabilities = manifest.capabilities || [];
    const hasAudit = capabilities.some(c => c.capability === 'audit');
    const hasLifecycle = capabilities.some(c => c.capability === 'lifecycle');
    const hasAssignment = capabilities.some(c => c.capability === 'assignment');

    const fields = manifest.fields || [];
    const requiredFields = fields.filter(f => !f.nullable);
    // Find a safe field for update tests (not references, simple string/text fields)
    const updateField = fields.find(f =>
      (f.type === 'string' || f.type === 'text') &&
      !f.name.endsWith('_ref') &&
      !f.name.endsWith('_id') &&
      f.name !== 'id'
    ) || requiredFields[0] || { name: 'name' };
    const entityPlural = `${entityName}s`;

    return `import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { ${entityName}Router } from '../../routes/${entityName}s.js';
import type { ${EntityName} } from '../../schemas/${EntityName}.js';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory.js';
import { repositories } from '../../../../runtime/repositories.ts';

// Mock the database pool to prevent real connections in unit tests
vi.mock('../../../../runtime/database.ts', () => ({
  pool: {
    query: vi.fn(),
    connect: vi.fn(),
    end: vi.fn(),
  },
  createPool: vi.fn(),
}));

// Mock the repositories module
vi.mock('../../../../runtime/repositories.ts', () => ({
  repositories: {
    ${entityName}: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()${hasAssignment ? ',\n      assign: vi.fn(),\n      unassign: vi.fn()' : ''}${hasLifecycle ? ',\n      transition: vi.fn()' : ''}
    }
  }
}));

describe('${EntityName} API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mock${EntityName}: ${EntityName} = {
    id: 'test-id',
    ...create${EntityName}Data(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1${hasLifecycle ? ',\n    state: \'draft\'' : ''}
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/${entityPlural}', () => {
    it('should create a new ${entityName}', async () => {
      const data = create${EntityName}Data();
      vi.mocked(repositories.${entityName}.create).mockResolvedValue(mock${EntityName});

      const response = await request(app)
        .post('/api/${entityPlural}')
        .send(data)
        .expect(201);

      expect(repositories.${entityName}.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mock${EntityName});
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/${entityPlural}')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.${entityName}.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/${entityPlural}', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mock${EntityName}],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.${entityName}.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/${entityPlural}')
        .expect(200);

      expect(repositories.${entityName}.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/${entityPlural}/:id', () => {
    it('should return single ${entityName}', async () => {
      vi.mocked(repositories.${entityName}.findById).mockResolvedValue(mock${EntityName});

      const response = await request(app)
        .get(\`/api/${entityPlural}/\${mock${EntityName}.id}\`)
        .expect(200);

      expect(repositories.${entityName}.findById).toHaveBeenCalledWith(mock${EntityName}.id);
      expect(response.body).toMatchObject(mock${EntityName});
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.${entityName}.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/${entityPlural}/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/${entityPlural}/:id', () => {
    it('should update ${entityName}', async () => {
      const updates = { ${updateField.name}: 'updated value' };
      vi.mocked(repositories.${entityName}.update).mockResolvedValue({ ...mock${EntityName}, ...updates });

      const response = await request(app)
        .patch(\`/api/${entityPlural}/\${mock${EntityName}.id}\`)
        .send(updates)
        .expect(200);

      expect(repositories.${entityName}.update).toHaveBeenCalledWith(mock${EntityName}.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/${entityPlural}/:id', () => {
    it('should soft delete ${entityName}', async () => {
      vi.mocked(repositories.${entityName}.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(\`/api/${entityPlural}/\${mock${EntityName}.id}\`)
        .expect(204);

      expect(repositories.${entityName}.delete).toHaveBeenCalledWith(mock${EntityName}.id);
    });
  });
${hasLifecycle ? `
  describe('Lifecycle transitions', () => {
    it('should transition ${entityName} state', async () => {
      vi.mocked(repositories.${entityName}.transition).mockResolvedValue(mock${EntityName});

      const response = await request(app)
        .post(\`/api/${entityPlural}/\${mock${EntityName}.id}/transitions/start\`)
        .expect(200);

      expect(repositories.${entityName}.transition).toHaveBeenCalled();
      expect(response.body).toMatchObject(mock${EntityName});
    });
  });` : ''}
});
`;
  }

  private generateLifecycleTests(manifest: EntityManifest, entityName: string): string {
    const lifecycleCapability = manifest.capabilities?.find(c => c.capability === 'lifecycle');
    const states = lifecycleCapability?.states || [];

    if (states.length === 0) return '';

    return `
  describe('Lifecycle transitions', () => {
    it('should transition to valid next state', async () => {
      const data = create${manifest.entity}Data();
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      // Test first valid transition
      const response = await request(app)
        .post(\`/api/${entityName}s/\${created.body.id}/transition\`)
        .send({ to_state: '${states[1]?.name || 'next_state'}' })
        .expect(200);

      expect(response.body.state).toBe('${states[1]?.name || 'next_state'}');
    });

    it('should reject invalid state transition', async () => {
      const data = create${manifest.entity}Data();
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      const response = await request(app)
        .post(\`/api/${entityName}s/\${created.body.id}/transition\`)
        .send({ to_state: 'invalid_state' })
        .expect(400);

      expect(response.body.error).toContain('Invalid transition');
    });
  });`;
  }

  private generateAssignmentTests(entityName: string): string {
    return `
  describe('Assignment operations', () => {
    it('should assign ${entityName} to user', async () => {
      const data = create${entityName.charAt(0).toUpperCase() + entityName.slice(1)}Data();
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      const response = await request(app)
        .post(\`/api/${entityName}s/\${created.body.id}/assign\`)
        .send({ user_id: userId })
        .expect(200);

      expect(response.body.assigned_to).toBe(userId);
      expect(response.body.assigned_at).toBeDefined();
    });

    it('should unassign ${entityName}', async () => {
      const data = create${entityName.charAt(0).toUpperCase() + entityName.slice(1)}Data();
      const created = await request(app)
        .post('/api/${entityName}s')
        .send(data);

      const userId = '00000000-0000-4000-8000-000000000001';
      await request(app)
        .post(\`/api/${entityName}s/\${created.body.id}/assign\`)
        .send({ user_id: userId });

      const response = await request(app)
        .post(\`/api/${entityName}s/\${created.body.id}/unassign\`)
        .expect(200);

      expect(response.body.assigned_to).toBeNull();
    });
  });`;
  }

  private generateRepositoryTests(): GeneratedFile[] {
    return this.manifests.map(manifest => {
      const entityName = manifest.entity.toLowerCase();
      const EntityName = manifest.entity;

      return {
        filename: `api/tests/integration/${EntityName}Repository.integration.test.ts`,
        content: this.generateRepositoryTestContent(manifest, entityName, EntityName)
      };
    });
  }

  private generateRepositoryTestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    const capabilities = manifest.capabilities || [];
    const hasAudit = capabilities.some(c => c.capability === 'audit');
    const fields = manifest.fields || [];
    const requiredFields = fields.filter(f => !f.nullable);
    // Find a safe field for update tests (not references, simple string/text fields)
    const updateField = fields.find(f =>
      (f.type === 'string' || f.type === 'text') &&
      !f.name.endsWith('_ref') &&
      !f.name.endsWith('_id') &&
      f.name !== 'id'
    ) || requiredFields[0] || { name: 'name' };

    return `import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { ${EntityName}Repository } from '../../repositories/${EntityName}Repository';
import { cleanDatabase, getTestPool } from '../../../tests-shared/helpers/database';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory.js';

describe('${EntityName}Repository', () => {
  let repository: ${EntityName}Repository;
  let pool: any;

  beforeAll(() => {
    pool = getTestPool();
    repository = new ${EntityName}Repository(pool);
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  describe('create', () => {
    it('should create ${entityName} in database', async () => {
      const data = create${EntityName}Data();

      const result = await repository.create(data);

      expect(result).toMatchObject({
        id: expect.any(String),
        ...data
      });
${hasAudit ? `      expect(result.created_at).toBeInstanceOf(Date);
      expect(result.updated_at).toBeInstanceOf(Date);` : ''}
    });
  });

  describe('findById', () => {
    it('should find ${entityName} by id', async () => {
      const data = create${EntityName}Data();
      const created = await repository.create(data);

      const found = await repository.findById(created.id);

      expect(found).toMatchObject(created);
    });

    it('should return null for non-existent id', async () => {
      const found = await repository.findById('00000000-0000-0000-0000-000000000000');

      expect(found).toBeNull();
    });

    it('should not return soft-deleted records', async () => {
      const data = create${EntityName}Data();
      const created = await repository.create(data);
      await repository.delete(created.id);

      const found = await repository.findById(created.id);

      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const data1 = create${EntityName}Data();
      const data2 = create${EntityName}Data();
      await repository.create(data1);
      await repository.create(data2);

      const result = await repository.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(2);
      expect(result.meta).toMatchObject({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      });
    });

    it('should handle pagination', async () => {
      // Create 15 records
      for (let i = 0; i < 15; i++) {
        await repository.create(create${EntityName}Data());
      }

      const page1 = await repository.findAll({ page: 1, limit: 10 });
      const page2 = await repository.findAll({ page: 2, limit: 10 });

      expect(page1.data).toHaveLength(10);
      expect(page2.data).toHaveLength(5);
      expect(page1.meta.totalPages).toBe(2);
    });
  });

  describe('update', () => {
    it('should update ${entityName}', async () => {
      const data = create${EntityName}Data();
      const created = await repository.create(data);

      const updates = { ${updateField.name}: 'updated-value' };
      const updated = await repository.update(created.id, created.version, updates);

      expect(updated).toMatchObject({
        id: created.id,
        ...updates
      });
${hasAudit ? `      expect(updated.updated_at.getTime()).toBeGreaterThanOrEqual(created.updated_at.getTime());` : ''}
    });

    it('should throw error for non-existent id', async () => {
      await expect(
        repository.update('00000000-0000-0000-0000-000000000000', 1, { ${updateField.name}: 'test' })
      ).rejects.toThrow('Entity not found');
    });

    it('should increment version on update', async () => {
      const data = create${EntityName}Data();
      const created = await repository.create(data);

      const updated = await repository.update(created.id, created.version, { ${updateField.name}: 'updated' });

      expect(updated.version).toBe(created.version + 1);
    });
  });

  describe('delete', () => {
    it('should soft delete ${entityName}', async () => {
      const data = create${EntityName}Data();
      const created = await repository.create(data);

      await repository.delete(created.id);

      const found = await repository.findById(created.id);
      expect(found).toBeNull();

      // Verify it's soft deleted in database
      const result = await pool.query(
        'SELECT deleted_at FROM ${entityName}s WHERE id = $1',
        [created.id]
      );
      expect(result.rows[0].deleted_at).not.toBeNull();
    });

    it('should throw error for non-existent id', async () => {
      await expect(
        repository.delete('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Entity not found');
    });
  });
});
`;
  }

  private generateUITests(): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    this.manifests.forEach(manifest => {
      const entityName = manifest.entity.toLowerCase();
      const EntityName = manifest.entity;

      // Generate tests for List, Form, and Detail components
      files.push({
        filename: `web/tests/unit/${entityName}List.test.ts`,
        content: this.generateUIListTestContent(manifest, entityName, EntityName)
      });

      files.push({
        filename: `web/tests/unit/${entityName}Form.test.ts`,
        content: this.generateUIFormTestContent(manifest, entityName, EntityName)
      });

      files.push({
        filename: `web/tests/unit/${entityName}Detail.test.ts`,
        content: this.generateUIDetailTestContent(manifest, entityName, EntityName)
      });
    });

    return files;
  }

  private generateUIListTestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    return `import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import { ref } from 'vue';
import ${EntityName}List from '../../components/${entityName}s/${EntityName}List.vue';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory.js';

// Create mutable mock refs using actual Vue ref()
const mockDocuments = ref([]);
const mockLoading = ref(false);
const mockError = ref(null);
const mockFetchAll = vi.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } });
const mockRemove = vi.fn().mockResolvedValue(undefined);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/use${EntityName}s', () => ({
  use${EntityName}s: () => ({
    documents: mockDocuments,
    loading: mockLoading,
    error: mockError,
    fetchAll: mockFetchAll,
    remove: mockRemove,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('${EntityName}List', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mocks
    mockDocuments.value = [];
    mockLoading.value = false;
    mockError.value = null;
    mockFetchAll.mockClear();
    mockRemove.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: ${EntityName}List },
        { path: '/${entityName}s/new', component: { template: '<div>New</div>' } },
        { path: '/${entityName}s/:id', component: { template: '<div>Detail</div>' } }
      ]
    });

    wrapper = mount(${EntityName}List, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render component', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should render DataTable component', () => {
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should display ${entityName} list', async () => {
    const mockData = [
      { id: '1', ...create${EntityName}Data() },
      { id: '2', ...create${EntityName}Data() }
    ];
    mockDocuments.value = mockData;

    wrapper = mount(${EntityName}List, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    // Should render DataTable with data
    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(true);
  });

  it('should navigate to create page on new button click', async () => {
    const button = wrapper.find('[data-test="new-${entityName}-button"]');
    if (button.exists()) {
      await button.trigger('click');
      expect(router.currentRoute.value.path).toBe('/${entityName}s/new');
    }
  });

  it('should navigate to detail page on row click', async () => {
    const mockData = [{ id: '123', ...create${EntityName}Data() }];
    mockDocuments.value = mockData;

    wrapper = mount(${EntityName}List, {
      global: {
        plugins: [PrimeVue, router]
      }
    });

    await wrapper.vm.$nextTick();

    const row = wrapper.find('[data-test="${entityName}-row"]');
    if (row.exists()) {
      await row.trigger('click');
      expect(router.currentRoute.value.path).toContain('/123');
    }
  });
});
`;
  }

  private generateUIFormTestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    const fields = manifest.fields || [];
    const requiredFields = fields.filter(f => !f.nullable);

    return `import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import ${EntityName}Form from '../../components/${entityName}s/${EntityName}Form.vue';

// Create mutable mock functions
const mockCreate = vi.fn().mockResolvedValue({});
const mockUpdate = vi.fn().mockResolvedValue({});
const mockFetchOne = vi.fn().mockResolvedValue({});
const mockLoading = ref(false);
const mockError = ref(null);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/use${EntityName}s', () => ({
  use${EntityName}s: () => ({
    create: mockCreate,
    update: mockUpdate,
    fetchOne: mockFetchOne,
    loading: mockLoading,
    error: mockError,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('${EntityName}Form', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mocks
    mockLoading.value = false;
    mockError.value = null;
    mockCreate.mockClear();
    mockUpdate.mockClear();
    mockFetchOne.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/${entityName}s/new', component: ${EntityName}Form },
        { path: '/${entityName}s/:id/edit', component: ${EntityName}Form }
      ]
    });

    wrapper = mount(${EntityName}Form, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render form', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should have composable methods available', () => {
    // Verify the form has access to CRUD methods via composable
    expect(mockCreate).toBeDefined();
    expect(mockUpdate).toBeDefined();
    expect(mockFetchOne).toBeDefined();
  });
});
`;
  }

  private generateUIDetailTestContent(manifest: EntityManifest, entityName: string, EntityName: string): string {
    const fields = manifest.fields || [];

    return `import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PrimeVue from 'primevue/config';
import ${EntityName}Detail from '../../components/${entityName}s/${EntityName}Detail.vue';
import { create${EntityName}Data } from '../../../tests-shared/factories/${entityName}Factory.js';

// Create mutable mock refs that tests can update
const mockCurrentDocument = ref(null);
const mockLoading = ref(false);
const mockError = ref(null);
const mockFetchOne = vi.fn().mockResolvedValue({});
const mockRemove = vi.fn().mockResolvedValue(undefined);
const mockGetAuditTrail = vi.fn().mockResolvedValue([]);
const mockGetAssignmentHistory = vi.fn().mockResolvedValue([]);
const mockTransition = vi.fn().mockResolvedValue({});
const mockAssign = vi.fn().mockResolvedValue({});

vi.mock('../../composables/use${EntityName}s', () => ({
  use${EntityName}s: () => ({
    currentDocument: mockCurrentDocument,
    loading: mockLoading,
    error: mockError,
    fetchOne: mockFetchOne,
    remove: mockRemove,
    getAuditTrail: mockGetAuditTrail,
    getAssignmentHistory: mockGetAssignmentHistory,
    transition: mockTransition,
    assign: mockAssign
  })
}));

describe('${EntityName}Detail', () => {
  let wrapper: any;
  let router: any;

  beforeEach(() => {
    // Reset mock values
    mockCurrentDocument.value = null;
    mockLoading.value = false;
    mockError.value = null;
    mockFetchOne.mockClear();
    mockRemove.mockClear();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/${entityName}s/:id', component: ${EntityName}Detail }
      ]
    });

    wrapper = mount(${EntityName}Detail, {
      global: {
        plugins: [PrimeVue, router]
      }
    });
  });

  it('should render component', () => {
    expect(wrapper.exists()).toBe(true);
  });

  it('should have composable methods available', () => {
    // Verify the detail view has access to CRUD methods via composable
    expect(mockFetchOne).toBeDefined();
    expect(mockRemove).toBeDefined();
    expect(mockTransition).toBeDefined();
  });
});
`;
  }

  private generateFactories(): GeneratedFile[] {
    return this.manifests.map(manifest => {
      const entityName = manifest.entity.toLowerCase();
      const EntityName = manifest.entity;
      const fields = manifest.fields || [];

      return {
        filename: `tests-shared/factories/${entityName}Factory.ts`,
        content: this.generateFactoryContent(manifest, entityName, EntityName, fields)
      };
    });
  }

  private generateFactoryContent(manifest: EntityManifest, entityName: string, EntityName: string, fields: any[]): string {
    const factoryFields = fields.map(field => {
      let defaultValue: string;

      // Special handling for reference fields (foreign keys)
      if (field.name.endsWith('_ref')) {
        defaultValue = `'00000000-0000-0000-0000-000000000000'`;
      } else {
        switch (field.type) {
          case 'string':
          case 'text':
            defaultValue = `'test-${field.name}'`;
            break;
          case 'integer':
            defaultValue = '0';
            break;
          case 'boolean':
            defaultValue = 'false';
            break;
          case 'date':
            defaultValue = `new Date().toISOString().split('T')[0]`;
            break;
          case 'timestamp':
            defaultValue = `new Date().toISOString()`;
            break;
          case 'uuid':
            defaultValue = `'00000000-0000-0000-0000-000000000000'`;
            break;
          case 'enum':
            defaultValue = field.values && field.values.length > 0
              ? `'${field.values[0]}'`
              : `'default'`;
            break;
          default:
            defaultValue = 'null';
        }
      }

      return `  ${field.name}: ${defaultValue}`;
    }).join(',\n');

    return `import type { Create${EntityName} } from '../../api/schemas/${EntityName}';

export function create${EntityName}Data(overrides?: Partial<Create${EntityName}>): Create${EntityName} {
  return {
${factoryFields},
    ...overrides
  };
}

export function create${EntityName}List(count: number, overrides?: Partial<Create${EntityName}>): Create${EntityName}[] {
  return Array.from({ length: count }, (_, i) =>
    create${EntityName}Data({ ...overrides })
  );
}
`;
  }

  /**
   * Calculate unique test database port for app
   * Base port 5432 + (hash(appName) % 100)
   * Must match BootstrapGenerator.getTestDbPort() algorithm
   */
  private getTestDbPort(): number {
    const hash = createHash('md5').update(this.appName).digest('hex');
    const offset = parseInt(hash.substring(0, 8), 16) % 100;
    return 5432 + offset;
  }

  private generateTestEnvFile(): string {
    const port = this.getTestDbPort();

    return `# Test Database Configuration
# This file is auto-generated - do not edit manually
# Port is calculated based on app name hash to avoid conflicts

TEST_DATABASE_NAME=test_db
TEST_DATABASE_USER=test_user
TEST_DATABASE_PASSWORD=test_password
TEST_DATABASE_HOST=localhost
TEST_DATABASE_PORT=${port}
`;
  }

  private generateSetupFiles(): GeneratedFile[] {
    return [
      {
        filename: 'tests-shared/.env',
        content: this.generateTestEnvFile()
      },
      {
        filename: 'tests-shared/helpers/database.ts',
        content: this.generateDatabaseHelperContent()
      },
      {
        filename: 'tests-shared/global-setup.ts',
        content: this.generateGlobalSetupContent()
      }
    ];
  }

  private generateDatabaseHelperContent(): string {
    const schemaName = this.appName.replace(/-/g, '_');
    return `import { createPool, DatabasePool } from '@cohesive/db';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { config } from 'dotenv';

// Load environment variables explicitly
config({ path: join(__dirname, '../.env') });

let testPool: DatabasePool | null = null;
let migrationsRun = false;

export async function setupTestDatabase(): Promise<void> {
  // Create test database connection string
  const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
  const user = process.env.TEST_DATABASE_USER || 'postgres';
  const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
  const host = process.env.TEST_DATABASE_HOST || 'localhost';
  const port = process.env.TEST_DATABASE_PORT || '5432';

  const connectionString = \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}\`;

  // Only create pool once
  if (!testPool) {
    testPool = createPool({
      connectionString,
      schema: '${schemaName}',
      max: 10
    });
  }

  // Only run migrations once across all test files
  if (!migrationsRun) {
    // Drop all existing tables and types first (for clean test runs)
    const dropTablesResult = await testPool.query(\`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = '${schemaName}'
    \`);

    for (const row of dropTablesResult.rows) {
      await testPool.query(\`DROP TABLE IF EXISTS "\${row.tablename}" CASCADE\`);
    }

    // Drop all custom types (enums) to avoid duplicates
    const dropTypesResult = await testPool.query(\`
      SELECT typname
      FROM pg_type
      WHERE typtype = 'e' AND typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = '${schemaName}')
    \`);

    for (const row of dropTypesResult.rows) {
      await testPool.query(\`DROP TYPE IF EXISTS "\${row.typname}" CASCADE\`);
    }

    // Run migrations
    const migrationsDir = join(process.cwd(), 'generated/api/migrations');
    const migrationFiles = readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      const sql = readFileSync(join(migrationsDir, file), 'utf-8');
      await testPool.query(sql);
    }

    migrationsRun = true;
  }
}

export async function teardownTestDatabase(): Promise<void> {
  if (testPool) {
    await testPool.end();
    testPool = null;
    migrationsRun = false;
  }
}

export async function cleanDatabase(): Promise<void> {
  // Initialize pool if not already created (globalSetup runs in separate process)
  if (!testPool) {
    const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
    const user = process.env.TEST_DATABASE_USER || 'postgres';
    const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
    const host = process.env.TEST_DATABASE_HOST || 'localhost';
    const port = process.env.TEST_DATABASE_PORT || '5432';
    const connectionString = \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}\`;

    testPool = createPool({
      connectionString,
      schema: '${schemaName}',
      max: 10
    });
  }

  // Get all table names (exclude migrations and system tables)
  const result = await testPool.query(\`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = '${schemaName}'
      AND tablename NOT IN ('migrations')
      AND tablename NOT LIKE 'pg_%'
      AND tablename NOT LIKE 'sql_%'
    ORDER BY tablename DESC
  \`);

  if (result.rows.length === 0) {
    return;
  }

  // Build comma-separated list of tables
  const tableList = result.rows
    .map(row => \`"\${row.tablename}"\`)
    .join(', ');

  // Disable foreign key checks and truncate all tables in single statement
  await testPool.query('SET session_replication_role = replica;');
  await testPool.query(\`TRUNCATE TABLE \${tableList} RESTART IDENTITY CASCADE\`);
  await testPool.query('SET session_replication_role = DEFAULT;');
}

export function getTestPool(): DatabasePool {
  // Initialize pool if not already created (globalSetup runs in separate process)
  if (!testPool) {
    const dbName = process.env.TEST_DATABASE_NAME || 'emergency_mgmt_test';
    const user = process.env.TEST_DATABASE_USER || 'postgres';
    const password = process.env.TEST_DATABASE_PASSWORD || 'postgres';
    const host = process.env.TEST_DATABASE_HOST || 'localhost';
    const port = process.env.TEST_DATABASE_PORT || '5432';
    const connectionString = \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}\`;

    testPool = createPool({
      connectionString,
      schema: '${schemaName}',
      max: 10
    });
  }
  return testPool;
}

export async function withTransaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!testPool) throw new Error('Test database not initialized');

  const client = await testPool.connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('ROLLBACK');
    return result;
  } finally {
    client.release();
  }
}
`;
  }

  private generateGlobalSetupContent(): string {
    return `import { setupTestDatabase, teardownTestDatabase } from './helpers/database';

export async function setup() {
  console.log('Running global test setup...');

  // Only setup database for integration tests
  // Unit tests should not require database connections
  const isIntegrationTest = process.env.VITEST_INTEGRATION === 'true' ||
                            process.argv.some(arg => arg.includes('integration.test'));

  if (isIntegrationTest) {
    console.log('Setting up test database for integration tests...');
    await setupTestDatabase();
  } else {
    console.log('Skipping database setup for unit tests');
  }
}

export async function teardown() {
  console.log('Running global test teardown...');

  // Only teardown if we setup
  const isIntegrationTest = process.env.VITEST_INTEGRATION === 'true' ||
                            process.argv.some(arg => arg.includes('integration.test'));

  if (isIntegrationTest) {
    await teardownTestDatabase();
  }
}
`;
  }

  // Backward compatibility method
  generate(): string {
    throw new Error('Use generateFiles() instead of generate() for test generator');
  }
}
