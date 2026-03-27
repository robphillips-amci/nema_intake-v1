import { describe, it, expect } from 'vitest';
import { UIGenerator } from '../../../src/generation/generators/ui-generator.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('UIGenerator', () => {
  it('should initialize with empty manifests array', () => {
    const generator = new UIGenerator([]);
    expect(generator).toBeDefined();
  });

  it('should generate files array', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();

    expect(Array.isArray(files)).toBe(true);
    expect(files.length).toBeGreaterThan(0);
  });
});

describe('List Component Generation', () => {
  it('should generate List component with DataTable', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('IncidentList.vue'));

    expect(listFile).toBeDefined();
    expect(listFile?.content).toContain('<DataTable');
    expect(listFile?.content).toContain('v-model:filters="filters"');
    expect(listFile?.content).toContain(':value="incidents"');
    expect(listFile?.content).toContain('paginator');
  });

  it('should generate columns for display fields', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('IncidentList.vue'));

    expect(listFile?.content).toContain('field="title"');
    expect(listFile?.content).toContain('header="Title"');
    expect(listFile?.content).toContain('field="severity"');
    expect(listFile?.content).toContain('header="Severity"');
  });

  it('should exclude system fields from display', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'created_at', type: 'datetime', required: true },
        { name: 'updated_at', type: 'datetime', required: true },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('IncidentList.vue'));

    expect(listFile?.content).toContain('field="title"');
    expect(listFile?.content).not.toContain('field="created_at"');
    expect(listFile?.content).not.toContain('field="updated_at"');
  });

  it('should generate enum filters for enum fields', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'status', type: 'enum', values: ['open', 'closed'], required: true },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('IncidentList.vue'));

    expect(listFile?.content).toContain('statusOptions');
    expect(listFile?.content).toContain("'open'");
    expect(listFile?.content).toContain("'closed'");
  });
});

describe('Form Component Generation', () => {
  it('should generate Form component with input fields', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile).toBeDefined();
    expect(formFile?.content).toContain('<form');
    expect(formFile?.content).toContain('v-model="formData.title"');
    expect(formFile?.content).toContain('v-model="formData.description"');
  });

  it('should map field types to correct components', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
        { name: 'severity', type: 'enum', values: ['low', 'high'], required: true },
        { name: 'is_active', type: 'boolean', required: false },
        { name: 'count', type: 'number', required: false },
        { name: 'occurred_at', type: 'datetime', required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile?.content).toContain('<InputText'); // string
    expect(formFile?.content).toContain('<Textarea'); // text
    expect(formFile?.content).toContain('<Select'); // enum
    expect(formFile?.content).toContain('<Checkbox'); // boolean
    expect(formFile?.content).toContain('<InputNumber'); // number
    expect(formFile?.content).toContain('<Calendar'); // datetime
  });

  it('should mark required fields', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'text', required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile?.content).toContain('required');
  });

  it('should generate enum options for dropdowns', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [
        { name: 'severity', type: 'enum', values: ['low', 'medium', 'high'], required: true },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('IncidentForm.vue'));

    expect(formFile?.content).toContain('severityOptions');
    expect(formFile?.content).toContain("'low'");
    expect(formFile?.content).toContain("'medium'");
    expect(formFile?.content).toContain("'high'");
  });
});

describe('Composable Generation', () => {
  it('should generate composable with CRUD methods', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile).toBeDefined();
    expect(composableFile?.content).toContain('export function useIncidents()');
    expect(composableFile?.content).toContain('const fetchAll =');
    expect(composableFile?.content).toContain('const fetchOne =');
    expect(composableFile?.content).toContain('const create =');
    expect(composableFile?.content).toContain('const update =');
    expect(composableFile?.content).toContain('const remove =');
  });

  it('should use correct API endpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile?.content).toContain("'/api/incidents'");
  });

  it('should add assignment methods when capability exists', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'assignment', binding: 'always' }],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile?.content).toContain('const assign =');
    expect(composableFile?.content).toContain('/api/incidents/${id}/assign');
    expect(composableFile?.content).toContain('const getAssignmentHistory =');
  });

  it('should add audit methods when capability exists', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [{ capability: 'audit', binding: 'always' }],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile?.content).toContain('const getAuditTrail =');
    expect(composableFile?.content).toContain('/api/incidents/${id}/audit');
  });

  it('should add lifecycle transition methods', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['new', 'assigned', 'closed'],
        initial: 'new',
        transitions: [
          { from: 'new', to: 'assigned', requires: [] },
          { from: 'assigned', to: 'closed', requires: [] },
        ],
      },
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile?.content).toContain('const transition =');
    expect(composableFile?.content).toContain('/api/incidents/${id}/transitions/');
    expect(composableFile?.content).toContain('409'); // Conflict handling for invalid transitions
  });
});

describe('Infrastructure Generation', () => {
  it('should generate API client with axios', () => {
    const generator = new UIGenerator([]);
    const files = generator.generateFiles();
    const apiClientFile = files.find(f => f.filename === 'composables/useApiClient.ts');

    expect(apiClientFile).toBeDefined();
    expect(apiClientFile?.content).toContain('import axios');
    expect(apiClientFile?.content).toContain('export { apiClient }');
    expect(apiClientFile?.content).toContain('interceptors');
  });

  it('should generate auth stub', () => {
    const generator = new UIGenerator([]);
    const files = generator.generateFiles();
    const authFile = files.find(f => f.filename.includes('useAuth.ts'));

    expect(authFile).toBeDefined();
    expect(authFile?.content).toContain('export function useAuth()');
    expect(authFile?.content).toContain('isAuthenticated');
  });

  it('should generate router with entity routes', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const routerFile = files.find(f => f.filename.includes('router') && f.filename.includes('index.ts'));

    expect(routerFile).toBeDefined();
    expect(routerFile?.content).toContain('createRouter');
    expect(routerFile?.content).toContain('createWebHistory');
    expect(routerFile?.content).toContain("path: 'incidents'");
    expect(routerFile?.content).toContain('meta: { requiresAuth: true }');
  });
});

describe('Per-Entity File Generation', () => {
  it('should generate separate files per entity', () => {
    const manifests: EntityManifest[] = [
      {
        entity: 'Incident',
        namespace: 'test',
        fields: [{ name: 'title', type: 'string', required: true }],
        capabilities: [],
      },
      {
        entity: 'Location',
        namespace: 'test',
        fields: [{ name: 'name', type: 'string', required: true }],
        capabilities: [],
      },
    ];

    const generator = new UIGenerator(manifests);
    const files = generator.generateFiles();

    // Each entity should have: List, Form, Detail + Composable (4 minimum)
    const incidentFiles = files.filter(f =>
      f.filename.toLowerCase().includes('incident') &&
      !f.filename.includes('incidentupdate')
    );
    const locationFiles = files.filter(f => f.filename.toLowerCase().includes('location'));

    expect(incidentFiles.length).toBeGreaterThanOrEqual(3);
    expect(locationFiles.length).toBeGreaterThanOrEqual(3);
  });

  it('should generate capability-specific components when needed', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [
        { capability: 'assignment', binding: 'always' },
        { capability: 'audit', binding: 'always' },
      ],
      lifecycle: {
        states: ['new', 'closed'],
        initial: 'new',
        transitions: [{ from: 'new', to: 'closed', requires: [] }],
      },
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();

    expect(files.some(f => f.filename.includes('AssignmentDialog'))).toBe(true);
    expect(files.some(f => f.filename.includes('AuditViewer'))).toBe(true);
    expect(files.some(f => f.filename.includes('LifecycleActions'))).toBe(true);
  });
});

describe('Field Type Mapping', () => {
  it('should handle all supported field types', () => {
    const manifest: EntityManifest = {
      entity: 'TestEntity',
      namespace: 'test',
      fields: [
        { name: 'str_field', type: 'string', required: true },
        { name: 'text_field', type: 'text', required: false },
        { name: 'num_field', type: 'number', required: false },
        { name: 'int_field', type: 'integer', required: false },
        { name: 'bool_field', type: 'boolean', required: false },
        { name: 'date_field', type: 'date', required: false },
        { name: 'datetime_field', type: 'datetime', required: false },
        { name: 'enum_field', type: 'enum', values: ['a', 'b'], required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('TestEntityForm.vue'));

    expect(formFile?.content).toContain('InputText'); // string
    expect(formFile?.content).toContain('Textarea'); // text
    expect(formFile?.content).toContain('InputNumber'); // number/integer
    expect(formFile?.content).toContain('Checkbox'); // boolean
    expect(formFile?.content).toContain('Calendar'); // date/datetime
    expect(formFile?.content).toContain('Select'); // enum
  });

  it('should handle datetime with showTime flag', () => {
    const manifest: EntityManifest = {
      entity: 'TestEntity',
      namespace: 'test',
      fields: [
        { name: 'date_only', type: 'date', required: false },
        { name: 'date_time', type: 'datetime', required: false },
      ],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const formFile = files.find(f => f.filename.includes('TestEntityForm.vue'));

    expect(formFile?.content).toContain('showTime');
  });
});

describe('Pluralization', () => {
  it('should pluralize regular nouns', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('useIncidents.ts'));

    expect(composableFile?.content).toContain("'/api/incidents'");
  });

  it('should handle nouns ending in y', () => {
    const manifest: EntityManifest = {
      entity: 'Category',
      namespace: 'test',
      fields: [{ name: 'name', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('Categories'));

    expect(composableFile).toBeDefined();
    expect(composableFile?.content).toContain('/api/categories');
  });

  it('should handle nouns ending in s', () => {
    const manifest: EntityManifest = {
      entity: 'Status',
      namespace: 'test',
      fields: [{ name: 'name', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const composableFile = files.find(f => f.filename.includes('Statuses'));

    expect(composableFile).toBeDefined();
    expect(composableFile?.content).toContain('/api/statuses');
  });
});

describe('Lifecycle Status Column', () => {
  it('should use state field (not status) for entities with lifecycle', () => {
    const manifest: EntityManifest = {
      entity: 'Document',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['draft', 'published'],
        initial: 'draft',
        transitions: [{ from: 'draft', to: 'published', requires: [] }],
      },
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('DocumentList.vue'));

    // Status column should reference 'state' field, not 'status'
    expect(listFile?.content).toContain('field="state"');
    expect(listFile?.content).toContain('data.state');
    expect(listFile?.content).not.toContain('data.status');
  });

  it('should generate getStateColor helper for lifecycle entities', () => {
    const manifest: EntityManifest = {
      entity: 'Document',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
      lifecycle: {
        states: ['draft', 'published', 'archived'],
        initial: 'draft',
        transitions: [
          { from: 'draft', to: 'published', requires: [] },
          { from: 'published', to: 'archived', requires: [] },
        ],
      },
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const listFile = files.find(f => f.filename.includes('DocumentList.vue'));

    expect(listFile?.content).toContain('const getStateColor =');
    expect(listFile?.content).toContain('getStateColor(data.state)');
  });
});

describe('Design System Integration', () => {
  it('should inject design system CSS imports in correct order', () => {
    const generator = new UIGenerator([]);
    const files = generator.generateFiles();
    const mainFile = files.find(f => f.filename.includes('main.ts'));

    expect(mainFile).toBeDefined();
    expect(mainFile?.content).toContain("import '@cohesive/ui/styles/index.css'");
    expect(mainFile?.content).toContain("import '../../custom/styles/theme.css'");
    expect(mainFile?.content).toContain("import '../../custom/styles/components.css'");
    expect(mainFile?.content).toContain("import 'primeicons/primeicons.css'");
  });

  it('should import base design system before app overrides', () => {
    const generator = new UIGenerator([]);
    const files = generator.generateFiles();
    const mainFile = files.find(f => f.filename.includes('main.ts'));

    const content = mainFile?.content || '';
    const baseImportIndex = content.indexOf("import '@cohesive/ui/styles/index.css'");
    const themeImportIndex = content.indexOf("import '../../custom/styles/theme.css'");
    const componentsImportIndex = content.indexOf("import '../../custom/styles/components.css'");
    const iconsImportIndex = content.indexOf("import 'primeicons/primeicons.css'");

    // Base should come first
    expect(baseImportIndex).toBeLessThan(themeImportIndex);
    expect(baseImportIndex).toBeLessThan(componentsImportIndex);

    // App overrides should come after base
    expect(themeImportIndex).toBeLessThan(iconsImportIndex);
    expect(componentsImportIndex).toBeLessThan(iconsImportIndex);
  });

  it('should include explanatory comments about import order', () => {
    const generator = new UIGenerator([]);
    const files = generator.generateFiles();
    const mainFile = files.find(f => f.filename.includes('main.ts'));

    expect(mainFile?.content).toContain('// Import order is critical: base → overrides → icons');
    expect(mainFile?.content).toContain('// 1. Base design system (FIRST)');
    expect(mainFile?.content).toContain('// 2. App overrides (SECOND - overwrites base)');
    expect(mainFile?.content).toContain('// 3. PrimeIcons (LAST)');
  });
});

describe('ChatWidget Integration', () => {
  it('should wrap ChatWidget in positioned container', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const layoutFile = files.find(f => f.filename === 'layouts/MainLayout.vue');

    expect(layoutFile).toBeDefined();
    expect(layoutFile?.content).toContain('<div class="chat-widget-container">');
    expect(layoutFile?.content).toContain('<ChatWidget />');
    expect(layoutFile?.content).toContain('</div>');
  });

  it('should include bottom-right positioning CSS with responsive breakpoints', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const layoutFile = files.find(f => f.filename === 'layouts/MainLayout.vue');

    expect(layoutFile).toBeDefined();
    expect(layoutFile?.content).toContain('.chat-widget-container {');
    expect(layoutFile?.content).toContain('position: fixed;');
    expect(layoutFile?.content).toContain('bottom: 24px;');
    expect(layoutFile?.content).toContain('right: 24px;');
    expect(layoutFile?.content).toContain('z-index: 1000;');
    expect(layoutFile?.content).toContain('@media (max-width: 768px)');
    expect(layoutFile?.content).toContain('@media (max-width: 480px)');
  });
});
