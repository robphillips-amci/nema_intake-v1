# UI Generator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement governance-driven Vue 3 UI generator that creates complete CRUD interfaces with capability-driven components from entity manifests.

**Architecture:** Follow existing generator pattern (read manifests → generate files → write to disk). Restructure all generators to output to `generated/api/` and create new UIGenerator outputting to `generated/web/`. Single Express runtime serves both API and Vite-powered Vue app.

**Tech Stack:** TypeScript, Vue 3 Composition API, PrimeVue, Zod, Vite, Express

---

## Phase 1: Folder Restructure (Prerequisite)

### Task 1.1: Update RouteGenerator CLI

**Files:**
- Modify: `src/generators/route-cli.ts`
- Test: Manual verification

**Step 1: Update output path in route-cli.ts**

```typescript
// src/generators/route-cli.ts
// Find the line with outputDir (around line 15-20)
// Change from:
const outputDir = join('apps', appName, 'generated', 'routes');

// To:
const outputDir = join('apps', appName, 'generated', 'api', 'routes');
```

**Step 2: Verify and commit**

```bash
npm run build
npm run generate:routes emergency-mgmt
# Verify files created in apps/emergency-mgmt/generated/api/routes/
git add src/generators/route-cli.ts
git commit -m "refactor: update RouteGenerator to output to generated/api/routes"
```

---

### Task 1.2: Update SchemaGenerator CLI

**Files:**
- Modify: `src/generators/schema-cli.ts`

**Step 1: Update output path**

```typescript
// src/generators/schema-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'schemas');
```

**Step 2: Verify and commit**

```bash
npm run build
npm run generate:schemas emergency-mgmt
# Verify files in apps/emergency-mgmt/generated/api/schemas/
git add src/generators/schema-cli.ts
git commit -m "refactor: update SchemaGenerator to output to generated/api/schemas"
```

---

### Task 1.3: Update MigrationGenerator CLI

**Files:**
- Modify: `src/generators/migration-cli.ts`

**Step 1: Update output path**

```typescript
// src/generators/migration-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'migrations');
```

**Step 2: Verify and commit**

```bash
npm run build
npm run generate:migrations emergency-mgmt
# Verify files in apps/emergency-mgmt/generated/api/migrations/
git add src/generators/migration-cli.ts
git commit -m "refactor: update MigrationGenerator to output to generated/api/migrations"
```

---

### Task 1.4: Update OpenAPIGenerator CLI

**Files:**
- Modify: `src/generators/cli.ts` (OpenAPI CLI)

**Step 1: Update output path**

```typescript
// src/generators/cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'openapi');
```

**Step 2: Verify and commit**

```bash
npm run build
npm run generate:openapi emergency-mgmt
# Verify files in apps/emergency-mgmt/generated/api/openapi/
git add src/generators/cli.ts
git commit -m "refactor: update OpenAPIGenerator to output to generated/api/openapi"
```

---

### Task 1.5: Update RepositoryGenerator CLI

**Files:**
- Modify: `src/generators/repository-cli.ts`

**Step 1: Update output path**

```typescript
// src/generators/repository-cli.ts
const outputDir = join('apps', appName, 'generated', 'api', 'repositories');
```

**Step 2: Verify and commit**

```bash
npm run build
npm run generate:repositories emergency-mgmt
# Verify files in apps/emergency-mgmt/generated/api/repositories/
git add src/generators/repository-cli.ts
git commit -m "refactor: update RepositoryGenerator to output to generated/api/repositories"
```

---

### Task 1.6: Update Runtime Imports

**Files:**
- Modify: `src/generators/runtime-generator.ts`

**Step 1: Update import paths in generated runtime/app.ts template**

```typescript
// src/generators/runtime-generator.ts
// Find the generateAppFile method
// Update imports to use generated/api/ paths

private generateAppFile(): string {
  const imports = this.manifests.map(m => {
    const entityLower = m.entity.toLowerCase();
    const plural = this.pluralize(entityLower);
    return `import { ${plural}Router } from '../generated/api/routes/${plural}.js';`;
  }).join('\n');

  return `import express from 'express';
${imports}

const app = express();

app.use(express.json());

${this.manifests.map(m => {
  const plural = this.pluralize(m.entity.toLowerCase());
  return `app.use('/api/v1/${plural}', ${plural}Router);`;
}).join('\n')}

export default app;
`;
}
```

**Step 2: Rebuild and test**

```bash
npm run build
npm run generate:runtime emergency-mgmt
# Verify runtime/app.ts has correct import paths
git add src/generators/runtime-generator.ts
git commit -m "refactor: update RuntimeGenerator to import from generated/api/"
```

---

## Phase 2: UI Generator Core

### Task 2.1: Create UIGenerator Class

**Files:**
- Create: `src/generators/ui-generator.ts`
- Test: Manual (generator tests in Phase 6)

**Step 1: Create basic UIGenerator class structure**

```typescript
// src/generators/ui-generator.ts
import type { EntityManifest, FieldDefinition } from '../schema/manifest.js';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class UIGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  /**
   * Generate all UI files for all entities
   */
  generateFiles(): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    // Per-entity components
    for (const manifest of this.manifests) {
      files.push(...this.generateEntityComponents(manifest));
      files.push(this.generateEntityComposable(manifest));
    }

    // Shared infrastructure
    files.push(this.generateApiClient());
    files.push(this.generateAuthComposable());
    files.push(this.generateRouter());
    files.push(this.generateMainLayout());
    files.push(this.generateHeader());
    files.push(this.generateSidebar());
    files.push(this.generateDashboard());
    files.push(this.generateTypeDefinitions());
    files.push(this.generateViteConfig());
    files.push(this.generatePackageJson());
    files.push(this.generateTsConfig());
    files.push(this.generateHtmlTemplate());
    files.push(this.generateMainApp());
    files.push(this.generateRootAppVue());

    return files;
  }

  private generateEntityComponents(manifest: EntityManifest): GeneratedFile[] {
    const entityName = manifest.entity;
    const entityPlural = this.pluralize(entityName.toLowerCase());

    const files: GeneratedFile[] = [
      {
        filename: `components/${entityPlural}/${entityName}List.vue`,
        content: this.generateListComponent(manifest),
      },
      {
        filename: `components/${entityPlural}/${entityName}Form.vue`,
        content: this.generateFormComponent(manifest),
      },
      {
        filename: `components/${entityPlural}/${entityName}Detail.vue`,
        content: this.generateDetailComponent(manifest),
      },
    ];

    // Capability-specific components
    if (this.hasCapability(manifest, 'assignment')) {
      files.push({
        filename: `components/${entityPlural}/${entityName}AssignmentDialog.vue`,
        content: this.generateAssignmentDialog(manifest),
      });
    }

    if (this.hasCapability(manifest, 'audit')) {
      files.push({
        filename: `components/${entityPlural}/${entityName}AuditViewer.vue`,
        content: this.generateAuditViewer(manifest),
      });
    }

    if (manifest.lifecycle) {
      files.push({
        filename: `components/${entityPlural}/${entityName}LifecycleActions.vue`,
        content: this.generateLifecycleActions(manifest),
      });
    }

    return files;
  }

  private generateEntityComposable(manifest: EntityManifest): GeneratedFile {
    const entityName = manifest.entity;
    return {
      filename: `composables/use${entityName}s.ts`,
      content: this.generateComposableContent(manifest),
    };
  }

  // Placeholder methods - will implement in subsequent tasks
  private generateListComponent(manifest: EntityManifest): string {
    return '<!-- List component placeholder -->';
  }

  private generateFormComponent(manifest: EntityManifest): string {
    return '<!-- Form component placeholder -->';
  }

  private generateDetailComponent(manifest: EntityManifest): string {
    return '<!-- Detail component placeholder -->';
  }

  private generateAssignmentDialog(manifest: EntityManifest): string {
    return '<!-- Assignment dialog placeholder -->';
  }

  private generateAuditViewer(manifest: EntityManifest): string {
    return '<!-- Audit viewer placeholder -->';
  }

  private generateLifecycleActions(manifest: EntityManifest): string {
    return '<!-- Lifecycle actions placeholder -->';
  }

  private generateComposableContent(manifest: EntityManifest): string {
    return '// Composable placeholder';
  }

  private generateApiClient(): GeneratedFile {
    return { filename: 'composables/useApiClient.ts', content: '// API client placeholder' };
  }

  private generateAuthComposable(): GeneratedFile {
    return { filename: 'composables/useAuth.ts', content: '// Auth composable placeholder' };
  }

  private generateRouter(): GeneratedFile {
    return { filename: 'router/index.ts', content: '// Router placeholder' };
  }

  private generateMainLayout(): GeneratedFile {
    return { filename: 'layouts/MainLayout.vue', content: '<!-- Layout placeholder -->' };
  }

  private generateHeader(): GeneratedFile {
    return { filename: 'layouts/Header.vue', content: '<!-- Header placeholder -->' };
  }

  private generateSidebar(): GeneratedFile {
    return { filename: 'layouts/Sidebar.vue', content: '<!-- Sidebar placeholder -->' };
  }

  private generateDashboard(): GeneratedFile {
    return { filename: 'components/Dashboard.vue', content: '<!-- Dashboard placeholder -->' };
  }

  private generateTypeDefinitions(): GeneratedFile {
    return { filename: 'types/api-types.ts', content: '// Types placeholder' };
  }

  private generateViteConfig(): GeneratedFile {
    return { filename: '../vite.config.ts', content: '// Vite config placeholder' };
  }

  private generatePackageJson(): GeneratedFile {
    return { filename: '../package.json', content: '{}' };
  }

  private generateTsConfig(): GeneratedFile {
    return { filename: '../tsconfig.json', content: '{}' };
  }

  private generateHtmlTemplate(): GeneratedFile {
    return { filename: '../index.html', content: '<!DOCTYPE html>' };
  }

  private generateMainApp(): GeneratedFile {
    return { filename: '../runtime/ui/main.ts', content: '// Main app placeholder' };
  }

  private generateRootAppVue(): GeneratedFile {
    return { filename: '../runtime/ui/App.vue', content: '<!-- App.vue placeholder -->' };
  }

  // Helper methods
  private hasCapability(manifest: EntityManifest, capability: string): boolean {
    return manifest.capabilities.some(c => c.capability === capability);
  }

  private pluralize(entity: string): string {
    const lower = entity.toLowerCase();
    if (lower.endsWith('y') && !['ay', 'ey', 'oy', 'uy'].some(v => lower.endsWith(v))) {
      return lower.slice(0, -1) + 'ies';
    }
    if (lower.endsWith('s') || lower.endsWith('x') || lower.endsWith('z') ||
        lower.endsWith('ch') || lower.endsWith('sh')) {
      return lower + 'es';
    }
    return lower + 's';
  }
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: add UIGenerator class skeleton"
```

---

### Task 2.2: Create UI Generator CLI

**Files:**
- Create: `src/generators/ui-cli.ts`

**Step 1: Create CLI tool**

```typescript
// src/generators/ui-cli.ts
import { UIGenerator } from './ui-generator.js';
import { readdir, readFile } from 'fs/promises';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import type { EntityManifest } from '../schema/manifest.js';

async function loadManifests(appName: string): Promise<EntityManifest[]> {
  const manifestDir = join('apps', appName, 'manifests');
  const files = await readdir(manifestDir);
  const jsonFiles = files.filter(f => f.endsWith('.json'));

  const manifests: EntityManifest[] = [];
  for (const file of jsonFiles) {
    const content = await readFile(join(manifestDir, file), 'utf-8');
    manifests.push(JSON.parse(content));
  }

  return manifests;
}

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:ui <app-name>');
    console.error('Example: npm run generate:ui emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🎨 Generating UI for app: ${appName}\n`);

  try {
    // Load manifests
    const manifests = await loadManifests(appName);
    console.log(`📋 Loaded ${manifests.length} manifests`);

    // Generate files
    const generator = new UIGenerator(manifests);
    const files = generator.generateFiles();
    console.log(`📦 Generated ${files.length} files`);

    // Write files
    const outputDir = join('apps', appName, 'generated', 'web');

    for (const file of files) {
      const filePath = join(outputDir, file.filename);
      const fileDir = join(filePath, '..');

      await mkdir(fileDir, { recursive: true });
      await writeFile(filePath, file.content, 'utf-8');
      console.log(`  ✓ ${file.filename}`);
    }

    console.log(`\n✅ UI generation complete!`);
    console.log(`\nFiles written to: ${outputDir}`);
    console.log(`\nNext steps:`);
    console.log(`  cd apps/${appName}`);
    console.log(`  npm install`);
    console.log(`  npm run dev`);
  } catch (error) {
    console.error('\n❌ Error generating UI:', error);
    process.exit(1);
  }
}

main().catch(console.error);
```

**Step 2: Add npm script to package.json**

```json
// package.json - add to scripts section
"generate:ui": "tsx src/generators/ui-cli.ts"
```

**Step 3: Commit**

```bash
git add src/generators/ui-cli.ts package.json
git commit -m "feat: add UI generator CLI tool"
```

---

### Task 2.3: Add Field Type Mapping Utilities

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Add helper methods for field type mapping**

```typescript
// src/generators/ui-generator.ts
// Add these methods to the UIGenerator class

private formatFieldLabel(fieldName: string): string {
  return fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

private isSystemField(fieldName: string): boolean {
  const systemFields = [
    'id', 'created_at', 'updated_at', 'deleted_at',
    'created_by', 'updated_by', 'tenant_id', 'version'
  ];
  return systemFields.includes(fieldName);
}

private isDisplayField(field: FieldDefinition): boolean {
  return !this.isSystemField(field.name) &&
         field.type !== 'text' && // Exclude long text
         field.type !== 'json';   // Exclude complex types
}

private getFormComponent(field: FieldDefinition): string {
  switch (field.type) {
    case 'text': return 'Textarea';
    case 'number':
    case 'integer': return 'InputNumber';
    case 'date':
    case 'datetime': return 'Calendar';
    case 'boolean': return 'Checkbox';
    case 'enum': return 'Dropdown';
    case 'reference': return 'Dropdown';
    default: return 'InputText';
  }
}

private getColumnDisplay(field: FieldDefinition): 'text' | 'tag' | 'date' | 'link' {
  if (field.type === 'enum' || field.type === 'boolean') return 'tag';
  if (field.type === 'date' || field.type === 'datetime') return 'date';
  if (field.type === 'reference') return 'link';
  return 'text';
}

private inferReferenceEntity(fieldName: string): string {
  // location_id -> Location
  if (fieldName.endsWith('_id')) {
    const entity = fieldName.slice(0, -3);
    return entity.charAt(0).toUpperCase() + entity.slice(1);
  }
  // assigned_to -> could be User, Responder, etc.
  // For now, return generic
  return 'Entity';
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: add field type mapping utilities to UIGenerator"
```

---

## Phase 3: Component Templates

### Task 3.1: Implement List Component Generator

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateListComponent placeholder**

```typescript
// src/generators/ui-generator.ts
private generateListComponent(manifest: EntityManifest): string {
  const entityName = manifest.entity;
  const entityLower = entityName.toLowerCase();
  const entityPlural = this.pluralize(entityLower);

  // Generate table columns
  const displayFields = manifest.fields
    .filter(f => this.isDisplayField(f))
    .slice(0, 5);

  const columns = this.generateTableColumns(displayFields, manifest);
  const enumOptions = this.generateEnumOptions(displayFields);

  return `<!-- Generated: components/${entityPlural}/${entityName}List.vue -->
<template>
  <div class="entity-list">
    <div class="list-header">
      <h2>${this.pluralize(entityName)}</h2>
      <Button
        label="Create ${entityName}"
        icon="pi pi-plus"
        @click="router.push('/${entityPlural}/new')"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="${entityPlural}"
          :loading="loading"
          paginator
          :rows="20"
          :totalRecords="totalRecords"
          :lazy="true"
          @page="onPage"
          @sort="onSort"
          filterDisplay="row"
          stripedRows
          removableSort
        >
          <Column field="id" header="ID" sortable>
            <template #body="{ data }">
              <RouterLink :to="\`/${entityPlural}/\${data.id}\`" class="link">
                {{ data.id.substring(0, 8) }}
              </RouterLink>
            </template>
          </Column>

${columns}

          <Column header="Actions" :exportable="false">
            <template #body="{ data }">
              <Button
                icon="pi pi-ellipsis-v"
                text
                @click="toggleMenu($event, data)"
              />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Menu ref="menu" :model="menuItems" popup />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { use${entityName}s } from '../../composables/use${entityName}s';
import type { ${entityName} } from '../../types/api-types';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import Menu from 'primevue/menu';
import InputText from 'primevue/inputtext';
import Dropdown from 'primevue/dropdown';
import { FilterMatchMode } from 'primevue/api';

const router = useRouter();
const { ${entityPlural}, loading, fetchAll, remove } = use${entityName}s();

const filters = ref({
${this.generateFilterRefs(displayFields)}
});

const totalRecords = ref(0);
const currentPage = ref(1);
const menu = ref();
const selected${entityName} = ref<${entityName} | null>(null);

${enumOptions}

const menuItems = computed(() => {
  if (!selected${entityName}.value) return [];

  return [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      command: () => router.push(\`/${entityPlural}/\${selected${entityName}.value!.id}\`),
    },
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => router.push(\`/${entityPlural}/\${selected${entityName}.value!.id}/edit\`),
    },
    { separator: true },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: async () => {
        if (confirm('Are you sure you want to delete this ${entityLower}?')) {
          await remove(selected${entityName}.value!.id);
          await loadData();
        }
      },
    },
  ];
});

const loadData = async () => {
  const params = {
    page: currentPage.value,
    limit: 20,
  };

  const result = await fetchAll(params);
  totalRecords.value = result.meta.total;
};

const onPage = (event: any) => {
  currentPage.value = event.page + 1;
  loadData();
};

const onSort = () => {
  loadData();
};

const toggleMenu = (event: Event, ${entityLower}: ${entityName}) => {
  selected${entityName}.value = ${entityLower};
  menu.value.toggle(event);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

${this.generateColorHelpers(manifest)}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-header h2 {
  margin: 0;
}

.link {
  color: var(--primary-color);
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

:deep(.p-column-filter) {
  width: 100%;
}
</style>`;
}

private generateTableColumns(fields: FieldDefinition[], manifest: EntityManifest): string {
  const columns: string[] = [];

  for (const field of fields) {
    const label = this.formatFieldLabel(field.name);

    if (field.type === 'enum') {
      columns.push(`          <Column field="${field.name}" header="${label}" sortable>
            <template #body="{ data }">
              <Tag :value="data.${field.name}" />
            </template>
            <template #filter="{ filterModel, filterCallback }">
              <Dropdown
                v-model="filterModel.value"
                :options="${field.name}Options"
                @change="filterCallback()"
                placeholder="Filter by ${label.toLowerCase()}"
                class="p-column-filter"
                showClear
              />
            </template>
          </Column>`);
    } else if (field.type === 'date' || field.type === 'datetime') {
      columns.push(`          <Column field="${field.name}" header="${label}" sortable>
            <template #body="{ data }">
              {{ formatDate(data.${field.name}) }}
            </template>
          </Column>`);
    } else if (field.type === 'boolean') {
      columns.push(`          <Column field="${field.name}" header="${label}" sortable>
            <template #body="{ data }">
              <Tag :value="data.${field.name} ? 'Yes' : 'No'" :severity="data.${field.name} ? 'success' : 'secondary'" />
            </template>
          </Column>`);
    } else {
      columns.push(`          <Column field="${field.name}" header="${label}" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                @input="filterCallback()"
                placeholder="Search by ${label.toLowerCase()}"
                class="p-column-filter"
              />
            </template>
          </Column>`);
    }
  }

  // Add status column if has lifecycle
  if (manifest.lifecycle) {
    columns.push(`          <Column field="status" header="Status" sortable>
            <template #body="{ data }">
              <Tag
                :value="data.status"
                :severity="getStatusColor(data.status)"
              />
            </template>
          </Column>`);
  }

  return columns.join('\n\n');
}

private generateFilterRefs(fields: FieldDefinition[]): string {
  const refs: string[] = [];

  for (const field of fields) {
    if (field.type === 'string') {
      refs.push(`  ${field.name}: { value: null, matchMode: FilterMatchMode.CONTAINS }`);
    } else if (field.type === 'enum') {
      refs.push(`  ${field.name}: { value: null, matchMode: FilterMatchMode.EQUALS }`);
    }
  }

  return refs.join(',\n');
}

private generateEnumOptions(fields: FieldDefinition[]): string {
  const enumFields = fields.filter(f => f.type === 'enum' && f.values);
  if (enumFields.length === 0) return '';

  return enumFields.map(f => {
    const values = f.values?.map(v => `'${v}'`).join(', ') || '';
    return `const ${f.name}Options = [${values}];`;
  }).join('\n');
}

private generateColorHelpers(manifest: EntityManifest): string {
  const helpers: string[] = [];

  // Check for severity field
  const severityField = manifest.fields.find(f => f.name === 'severity' && f.type === 'enum');
  if (severityField) {
    helpers.push(`const getSeverityColor = (severity: string) => {
  const colorMap: Record<string, string> = {
    low: 'success',
    medium: 'info',
    high: 'warning',
    critical: 'danger',
  };
  return colorMap[severity] || 'secondary';
};`);
  }

  // Add status color if has lifecycle
  if (manifest.lifecycle) {
    const states = manifest.lifecycle.states || [];
    helpers.push(`const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    new: 'info',
    assigned: 'warning',
    in_progress: 'primary',
    resolved: 'success',
    closed: 'secondary',
  };
  return colorMap[status] || 'secondary';
};`);
  }

  return helpers.join('\n\n');
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement List component generator"
```

---

### Task 3.2: Implement Form Component Generator

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateFormComponent placeholder**

```typescript
// src/generators/ui-generator.ts
private generateFormComponent(manifest: EntityManifest): string {
  const entityName = manifest.entity;
  const entityLower = entityName.toLowerCase();
  const entityPlural = this.pluralize(entityLower);

  const formFields = manifest.fields.filter(f => !this.isSystemField(f.name));
  const fieldsHtml = this.generateFormFields(formFields);
  const enumOptions = this.generateEnumOptionsForForm(formFields);

  return `<!-- Generated: components/${entityPlural}/${entityName}Form.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit ${entityName}' : 'Create ${entityName}' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
${fieldsHtml}

          <div class="form-actions full-width">
            <Button
              label="Cancel"
              severity="secondary"
              text
              @click="router.back()"
              :disabled="loading"
            />
            <Button
              type="submit"
              :label="isEditMode ? 'Update' : 'Create'"
              :loading="loading"
            />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { use${entityName}s } from '../../composables/use${entityName}s';
import type { Create${entityName}Request, Update${entityName}Request } from '../../types/api-types';
import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import InputNumber from 'primevue/inputnumber';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import Checkbox from 'primevue/checkbox';
import Button from 'primevue/button';

const router = useRouter();
const route = useRoute();
const { create, update, fetchOne, loading } = use${entityName}s();

const isEditMode = computed(() => !!route.params.id);
const ${entityLower}Id = computed(() => route.params.id as string);

const formData = reactive<Create${entityName}Request>({
${this.generateFormDataDefaults(formFields)}
});

const errors = reactive<Record<string, string>>({});

${enumOptions}

const load${entityName} = async () => {
  if (isEditMode.value) {
    const ${entityLower} = await fetchOne(${entityLower}Id.value);
    Object.assign(formData, ${entityLower});
  }
};

const handleSubmit = async () => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key]);

  try {
    if (isEditMode.value) {
      await update(${entityLower}Id.value, formData as Update${entityName}Request);
    } else {
      await create(formData);
    }
    router.push('/${entityPlural}');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await load${entityName}();
});
</script>

<style scoped>
.entity-form {
  max-width: 800px;
}

.form-header {
  margin-bottom: 1.5rem;
}

.form-header h2 {
  margin: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  font-weight: 600;
  color: var(--text-color);
}

.form-field label.required::after {
  content: ' *';
  color: var(--red-500);
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-field label {
  font-weight: normal;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--surface-border);
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>`;
}

private generateFormFields(fields: FieldDefinition[]): string {
  return fields.map(field => {
    const fieldName = field.name;
    const fieldLabel = this.formatFieldLabel(fieldName);
    const required = field.required ? 'class="required"' : '';
    const component = this.getFormComponent(field);

    if (field.type === 'text') {
      return `          <div class="form-field">
            <label for="${fieldName}" ${required}>${fieldLabel}</label>
            <Textarea
              id="${fieldName}"
              v-model="formData.${fieldName}"
              rows="5"
              :class="{ 'p-invalid': errors.${fieldName} }"
              placeholder="${field.description || `Enter ${fieldLabel.toLowerCase()}`}"
            />
            <small v-if="errors.${fieldName}" class="p-error">{{ errors.${fieldName} }}</small>
          </div>`;
    }

    if (field.type === 'enum') {
      return `          <div class="form-field">
            <label for="${fieldName}" ${required}>${fieldLabel}</label>
            <Dropdown
              id="${fieldName}"
              v-model="formData.${fieldName}"
              :options="${fieldName}Options"
              :class="{ 'p-invalid': errors.${fieldName} }"
              placeholder="Select ${fieldLabel.toLowerCase()}"
            />
            <small v-if="errors.${fieldName}" class="p-error">{{ errors.${fieldName} }}</small>
          </div>`;
    }

    if (field.type === 'date' || field.type === 'datetime') {
      return `          <div class="form-field">
            <label for="${fieldName}" ${required}>${fieldLabel}</label>
            <Calendar
              id="${fieldName}"
              v-model="formData.${fieldName}"
              ${field.type === 'datetime' ? 'showTime' : ''}
              :class="{ 'p-invalid': errors.${fieldName} }"
              placeholder="Select ${fieldLabel.toLowerCase()}"
            />
            <small v-if="errors.${fieldName}" class="p-error">{{ errors.${fieldName} }}</small>
          </div>`;
    }

    if (field.type === 'boolean') {
      return `          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="${fieldName}"
                v-model="formData.${fieldName}"
                :binary="true"
              />
              <label for="${fieldName}">${fieldLabel}</label>
            </div>
          </div>`;
    }

    if (field.type === 'number' || field.type === 'integer') {
      return `          <div class="form-field">
            <label for="${fieldName}" ${required}>${fieldLabel}</label>
            <InputNumber
              id="${fieldName}"
              v-model="formData.${fieldName}"
              :class="{ 'p-invalid': errors.${fieldName} }"
              placeholder="${field.description || `Enter ${fieldLabel.toLowerCase()}`}"
            />
            <small v-if="errors.${fieldName}" class="p-error">{{ errors.${fieldName} }}</small>
          </div>`;
    }

    // Default: InputText
    return `          <div class="form-field">
            <label for="${fieldName}" ${required}>${fieldLabel}</label>
            <InputText
              id="${fieldName}"
              v-model="formData.${fieldName}"
              :class="{ 'p-invalid': errors.${fieldName} }"
              placeholder="${field.description || `Enter ${fieldLabel.toLowerCase()}`}"
            />
            <small v-if="errors.${fieldName}" class="p-error">{{ errors.${fieldName} }}</small>
          </div>`;
  }).join('\n\n');
}

private generateFormDataDefaults(fields: FieldDefinition[]): string {
  return fields.map(field => {
    let defaultValue = 'null';

    if (field.type === 'string' || field.type === 'text') defaultValue = "''";
    if (field.type === 'number' || field.type === 'integer') defaultValue = '0';
    if (field.type === 'boolean') defaultValue = 'false';
    if (field.type === 'date' || field.type === 'datetime') defaultValue = 'new Date()';

    return `  ${field.name}: ${defaultValue}`;
  }).join(',\n');
}

private generateEnumOptionsForForm(fields: FieldDefinition[]): string {
  const enumFields = fields.filter(f => f.type === 'enum' && f.values);
  if (enumFields.length === 0) return '';

  return enumFields.map(f => {
    const values = f.values?.map(v => `'${v}'`).join(', ') || '';
    return `const ${f.name}Options = [${values}];`;
  }).join('\n');
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement Form component generator"
```

---

Due to length constraints, I'll continue the plan in the next response. This covers the critical first phases. Would you like me to continue with:

- Task 3.3: Detail Component
- Task 3.4: Composable Generator
- Phase 4: Infrastructure (Router, Layouts, etc.)
- Phase 5: Configuration Files
- Phase 6: Testing & Integration

Or would you prefer to start implementing what we have so far?
(Continuing the implementation plan...)

### Task 3.3: Implement Composable Generator

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateComposableContent placeholder**

```typescript
// src/generators/ui-generator.ts
private generateComposableContent(manifest: EntityManifest): string {
  const entityName = manifest.entity;
  const entityLower = entityName.toLowerCase();
  const entityPlural = this.pluralize(entityLower);

  const capabilityMethods = this.generateCapabilityMethods(manifest);

  return `// Generated: composables/use${entityName}s.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient';
import { useToast } from 'primevue/usetoast';
import type { ${entityName}, Create${entityName}Request, Update${entityName}Request, PaginatedResponse } from '../types/api-types';

export function use${entityName}s() {
  const toast = useToast();

  const ${entityPlural} = ref<${entityName}[]>([]);
  const current${entityName} = ref<${entityName} | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const fetchAll = async (filters?: Record<string, any>): Promise<PaginatedResponse<${entityName}>> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/api/v1/${entityPlural}', { params: filters });
      ${entityPlural}.value = response.data.data;
      return response.data;
    } catch (err) {
      error.value = err as Error;
      toast.add({ severity: 'error', summary: 'Failed to load ${entityPlural}', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchOne = async (id: string): Promise<${entityName}> => {
    loading.value = true;
    try {
      const response = await apiClient.get(\`/api/v1/${entityPlural}/\${id}\`);
      current${entityName}.value = response.data;
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to load ${entityLower}', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const create = async (data: Create${entityName}Request): Promise<${entityName}> => {
    loading.value = true;
    try {
      const response = await apiClient.post('/api/v1/${entityPlural}', data);
      toast.add({ severity: 'success', summary: '${entityName} created', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to create ${entityLower}', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const update = async (id: string, data: Update${entityName}Request): Promise<${entityName}> => {
    loading.value = true;
    try {
      const response = await apiClient.patch(\`/api/v1/${entityPlural}/\${id}\`, data);
      toast.add({ severity: 'success', summary: '${entityName} updated', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to update ${entityLower}', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const remove = async (id: string): Promise<void> => {
    loading.value = true;
    try {
      await apiClient.delete(\`/api/v1/${entityPlural}/\${id}\`);
      toast.add({ severity: 'success', summary: '${entityName} deleted', life: 3000 });
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Failed to delete ${entityLower}', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

${capabilityMethods}

  return {
    ${entityPlural},
    current${entityName},
    loading,
    error,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
${this.generateCapabilityReturns(manifest)}
  };
}
`;
}

private generateCapabilityMethods(manifest: EntityManifest): string {
  const methods: string[] = [];
  const entityPlural = this.pluralize(manifest.entity.toLowerCase());

  // Assignment capability
  if (this.hasCapability(manifest, 'assignment')) {
    methods.push(`  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(\`/api/v1/${entityPlural}/\${id}/assign\`, {
        assigned_to: assignedTo,
        notes,
      });
      toast.add({ severity: 'success', summary: 'Assigned successfully', life: 3000 });
      return response.data;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'Assignment failed', life: 5000 });
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getAssignmentHistory = async (id: string) => {
    const response = await apiClient.get(\`/api/v1/${entityPlural}/\${id}/assignment-history\`);
    return response.data;
  };`);
  }

  // Audit capability
  if (this.hasCapability(manifest, 'audit')) {
    methods.push(`  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(\`/api/v1/${entityPlural}/\${id}/audit\`);
    return response.data;
  };`);
  }

  // Lifecycle transitions
  if (manifest.lifecycle) {
    methods.push(`  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        \`/api/v1/${entityPlural}/\${id}/transitions/\${transitionName}\`,
        data
      );
      toast.add({ severity: 'success', summary: 'Transition successful', life: 3000 });
      return response.data;
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.add({
          severity: 'warn',
          summary: 'Invalid transition',
          detail: err.response.data.message,
          life: 5000
        });
      } else {
        toast.add({ severity: 'error', summary: 'Transition failed', life: 5000 });
      }
      throw err;
    } finally {
      loading.value = false;
    }
  };`);
  }

  return methods.join('\n\n');
}

private generateCapabilityReturns(manifest: EntityManifest): string {
  const returns: string[] = [];

  if (this.hasCapability(manifest, 'assignment')) {
    returns.push('    assign', '    getAssignmentHistory');
  }

  if (this.hasCapability(manifest, 'audit')) {
    returns.push('    getAuditTrail');
  }

  if (manifest.lifecycle) {
    returns.push('    transition');
  }

  return returns.length > 0 ? returns.join(',\n') + ',' : '';
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement Composable generator"
```

---

## Phase 4: Infrastructure Components

### Task 4.1: Implement API Client

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateApiClient placeholder**

```typescript
// src/generators/ui-generator.ts
private generateApiClient(): GeneratedFile {
  return {
    filename: 'composables/useApiClient.ts',
    content: `// Generated: composables/useApiClient.ts
import axios from 'axios';
import { useAuth } from './useAuth';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token and tenant
apiClient.interceptors.request.use((config) => {
  const { token, user } = useAuth();

  if (token.value) {
    config.headers.Authorization = \`Bearer \${token.value}\`;
  }

  if (user.value?.tenant_id) {
    config.headers['X-Tenant-ID'] = user.value.tenant_id;
  }

  return config;
});

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Could redirect to login
      console.error('Unauthorized - token may be expired');
    }

    return Promise.reject(error);
  }
);

export { apiClient };
`,
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement API client generator"
```

---

### Task 4.2: Implement Auth Stub

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateAuthComposable placeholder**

```typescript
// src/generators/ui-generator.ts
private generateAuthComposable(): GeneratedFile {
  return {
    filename: 'composables/useAuth.ts',
    content: `// Generated: composables/useAuth.ts
// This is a STUB implementation for development.
// Override this file in custom/web/composables/useAuth.ts

import { ref, computed } from 'vue';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  tenant_id: string;
  roles: string[];
}

export function useAuth() {
  // Development stub - provides mock user
  const user = ref<AuthUser | null>({
    id: 'dev-user-uuid',
    name: 'Dev User',
    email: 'dev@example.com',
    tenant_id: 'dev-tenant-uuid',
    roles: ['admin'],
  });

  const token = ref<string | null>('dev-token');

  const login = async (credentials: { email: string; password: string }) => {
    // TODO: Implement in custom/web/composables/useAuth.ts
    console.warn('Using stub auth - implement in custom/web/composables/useAuth.ts');
    return user.value;
  };

  const logout = async () => {
    // TODO: Implement in custom/web/composables/useAuth.ts
    user.value = null;
    token.value = null;
  };

  const isAuthenticated = computed(() => !!user.value);

  return {
    user,
    token,
    login,
    logout,
    isAuthenticated,
  };
}
`,
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement Auth stub generator"
```

---

### Task 4.3: Implement Router Generator

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Replace generateRouter placeholder**

```typescript
// src/generators/ui-generator.ts
private generateRouter(): GeneratedFile {
  const routes = this.manifests.map(m => {
    const entityName = m.entity;
    const entityPlural = this.pluralize(entityName.toLowerCase());

    return `      {
        path: '${entityPlural}',
        name: '${entityPlural}',
        component: () => import('../components/${entityPlural}/${entityName}List.vue'),
        meta: { title: '${this.pluralize(entityName)}' },
      },
      {
        path: '${entityPlural}/new',
        name: '${entityPlural}-create',
        component: () => import('../components/${entityPlural}/${entityName}Form.vue'),
        meta: { title: 'Create ${entityName}' },
      },
      {
        path: '${entityPlural}/:id',
        name: '${entityPlural}-detail',
        component: () => import('../components/${entityPlural}/${entityName}Detail.vue'),
        meta: { title: '${entityName} Details' },
      },
      {
        path: '${entityPlural}/:id/edit',
        name: '${entityPlural}-edit',
        component: () => import('../components/${entityPlural}/${entityName}Form.vue'),
        meta: { title: 'Edit ${entityName}' },
      },`;
  }).join('\n');

  return {
    filename: 'router/index.ts',
    content: `// Generated: router/index.ts
import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import MainLayout from '../layouts/MainLayout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('../components/Dashboard.vue'),
        meta: { title: 'Dashboard' },
      },
${routes}
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Auth guard
router.beforeEach((to, from, next) => {
  const { isAuthenticated } = useAuth();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    console.warn('Not authenticated - redirecting to login');
    // In production, redirect to login page
    // next({ name: 'login' });
    next(); // Allow for now with stub auth
  } else {
    next();
  }
});

export default router;
`,
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: implement Router generator"
```

---

## Phase 5: Configuration & Build Files

### Task 5.1: Generate package.json

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Implement generatePackageJson**

```typescript
// src/generators/ui-generator.ts
private generatePackageJson(): GeneratedFile {
  return {
    filename: '../package.json',
    content: JSON.stringify({
      name: 'generated-ui',
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        'dev:ui': 'vite',
        build: 'npm run build:api && npm run build:web',
        'build:api': 'tsc',
        'build:web': 'vite build',
        preview: 'vite preview',
        'type-check': 'vue-tsc --noEmit',
      },
      dependencies: {
        vue: '^3.4.0',
        'vue-router': '^4.3.0',
        primevue: '^3.50.0',
        primeicons: '^7.0.0',
        axios: '^1.6.0',
        zod: '^3.22.4',
      },
      devDependencies: {
        '@vitejs/plugin-vue': '^5.0.0',
        '@types/node': '^20.11.0',
        typescript: '^5.3.0',
        vite: '^5.1.0',
        'vue-tsc': '^1.8.27',
      },
    }, null, 2),
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: generate package.json"
```

---

### Task 5.2: Generate Vite Config

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Implement generateViteConfig**

```typescript
// src/generators/ui-generator.ts
private generateViteConfig(): GeneratedFile {
  return {
    filename: '../vite.config.ts',
    content: `import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './generated/web'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist/web',
    emptyOutDir: true,
  },
});
`,
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: generate Vite config"
```

---

### Task 5.3: Generate TypeScript Config

**Files:**
- Modify: `src/generators/ui-generator.ts`

**Step 1: Implement generateTsConfig**

```typescript
// src/generators/ui-generator.ts
private generateTsConfig(): GeneratedFile {
  return {
    filename: '../tsconfig.json',
    content: JSON.stringify({
      compilerOptions: {
        target: 'ES2020',
        useDefineForClassFields: true,
        module: 'ESNext',
        lib: ['ES2020', 'DOM', 'DOM.Iterable'],
        skipLibCheck: true,

        moduleResolution: 'bundler',
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        jsx: 'preserve',

        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,

        baseUrl: '.',
        paths: {
          '@/*': ['./generated/web/*'],
        },
      },
      include: ['generated/web/**/*.ts', 'generated/web/**/*.vue', 'runtime/ui/**/*'],
      references: [{ path: './tsconfig.node.json' }],
    }, null, 2),
  };
}
```

**Step 2: Commit**

```bash
git add src/generators/ui-generator.ts
git commit -m "feat: generate TypeScript config"
```

---

## Phase 6: Test & Verify

### Task 6.1: Test Generator Output

**Files:**
- Test: Manual verification

**Step 1: Run the generator**

```bash
npm run build
npm run generate:ui emergency-mgmt
```

**Step 2: Verify output structure**

```bash
tree apps/emergency-mgmt/generated/web
# Should see:
# - components/{entities}/
# - composables/
# - layouts/
# - router/
# - types/
```

**Step 3: Verify no errors**

```bash
cd apps/emergency-mgmt
npm install
npm run type-check
# Should pass with no errors
```

---

### Task 6.2: Update CLAUDE.md

**Files:**
- Modify: `CLAUDE.md`

**Step 1: Update folder structure documentation**

Find the section "6. ALWAYS Maintain Code Separation (Critical)" and update to:

```markdown
**✅ ALWAYS place generated code in:**
- `apps/{app}/generated/api/routes/*.ts` → One router per entity
- `apps/{app}/generated/api/schemas/*.ts` → One Zod schema per entity
- `apps/{app}/generated/api/migrations/*.sql` → One DDL per entity
- `apps/{app}/generated/api/openapi/*.yaml` → One YAML per entity
- `apps/{app}/generated/web/components/` → Vue components per entity
- `apps/{app}/generated/web/composables/` → Data composables
```

**Step 2: Add UI generator section**

Add new section after existing generator documentation:

```markdown
**Code Generation (UI Layer):**

**CRITICAL:** Frontend code goes to `apps/{app}/generated/web/`

**Generator Implementation Pattern:**
```typescript
export class UIGenerator {
  generateFiles(): GeneratedFile[] {
    return this.manifests.flatMap(manifest => [
      ...this.generateEntityComponents(manifest),
      this.generateEntityComposable(manifest),
    ]);
  }
}
```

**CLI commands:**
- `npm run generate:ui <app-name>` → Generate Vue UI

**Generated structure:**
```
apps/{app}/generated/web/
  components/{entity}/     ← List, Form, Detail views
  composables/             ← use{Entity}s data hooks
  layouts/                 ← MainLayout, Header, Sidebar
  router/                  ← Vue Router config
  types/                   ← TypeScript types
```
```

**Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md with api/web folder structure"
```

---

## Completion Checklist

- [ ] Phase 1: All existing generators output to `generated/api/`
- [ ] Phase 2: UIGenerator class created with core methods
- [ ] Phase 3: Component templates implemented (List, Form, Composable)
- [ ] Phase 4: Infrastructure (API client, Auth, Router)
- [ ] Phase 5: Configuration files (package.json, vite.config.ts, tsconfig.json)
- [ ] Phase 6: Generator tested and CLAUDE.md updated
- [ ] Generated code compiles without errors
- [ ] Documentation complete

---

## Next Steps After Implementation

1. **Create sample manifests** for testing
2. **Generate full emergency-mgmt app** UI
3. **Test in browser** (npm run dev)
4. **Implement Detail component** generator (not in this plan)
5. **Implement capability components** (Assignment, Audit, Lifecycle)
6. **Add layouts** (MainLayout, Header, Sidebar)

