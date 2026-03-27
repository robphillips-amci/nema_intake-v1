// src/generators/ui-generator.ts
import type { EntityManifest, FieldDefinition } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class UIGenerator {
  private manifests: EntityManifest[];
  private appName: string;

  constructor(manifests: EntityManifest[], appName: string = 'Application') {
    this.manifests = manifests;
    this.appName = appName;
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
    files.push(this.generateMainApp());
    files.push(this.generateRootAppVue());

    return files;
  }

  private generateEntityComponents(manifest: EntityManifest): GeneratedFile[] {
    const entityName = manifest.entity;
    const entityPlural = pluralize(entityName.toLowerCase());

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
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);
    const EntityPluralCapitalized = entityPlural.charAt(0).toUpperCase() + entityPlural.slice(1);

    return {
      filename: `composables/use${EntityPluralCapitalized}.ts`,
      content: this.generateComposableContent(manifest),
    };
  }

  // Component generators
  private generateListComponent(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);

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
      <h2>${pluralize(entityName)}</h2>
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
import Select from 'primevue/select';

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
              <Select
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

    // Add state column if has lifecycle
    if (manifest.lifecycle) {
      columns.push(`          <Column field="state" header="Status" sortable>
            <template #body="{ data }">
              <Tag
                :value="data.state"
                :severity="getStateColor(data.state)"
              />
            </template>
          </Column>`);
    }

    return columns.join('\n\n');
  }

  private generateFilterRefs(fields: FieldDefinition[]): string {
    const refs: string[] = [];

    for (const field of fields) {
      // Generate filter refs for all fields that have filter templates
      // (all except date, datetime, boolean which don't have filters)
      if (field.type === 'enum') {
        refs.push(`  ${field.name}: { value: null, matchMode: 'equals' }`);
      } else if (field.type !== 'date' && field.type !== 'datetime' && field.type !== 'boolean') {
        // Includes: string, text, uuid, number, integer, etc.
        refs.push(`  ${field.name}: { value: null, matchMode: 'contains' }`);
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

    // Add state color if has lifecycle
    if (manifest.lifecycle) {
      const states = manifest.lifecycle.states || [];
      helpers.push(`const getStateColor = (state: string) => {
  const colorMap: Record<string, string> = {
    new: 'info',
    assigned: 'warning',
    in_progress: 'primary',
    resolved: 'success',
    closed: 'secondary',
  };
  return colorMap[state] || 'secondary';
};`);
    }

    return helpers.join('\n\n');
  }

  private generateFormComponent(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);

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
import Select from 'primevue/select';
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
      // Filter out system-generated fields before updating
      // Keep version field explicitly for optimistic locking
      const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at', 'state']);
      const USER_EDITABLE_SYSTEM_FIELDS = new Set(['version']);

      const updateData: Update${entityName}Request = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof Update${entityName}Request] = (formData as any)[key];
        }
      });
      await update(${entityLower}Id.value, updateData);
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
            <Select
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

  private generateDetailComponent(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);
    const capitalizedPlural = entityPlural.charAt(0).toUpperCase() + entityPlural.slice(1);

    const displayFields = manifest.fields.filter(f => this.isDisplayField(f));
    const fieldRows = displayFields.map(field => this.generateDetailField(field, entityLower)).join('\n\n');

    const hasLifecycle = !!manifest.lifecycle;
    const hasAudit = this.hasCapability(manifest, 'audit');
    const hasAssignment = this.hasCapability(manifest, 'assignment');

    const imports = [
      "import { ref, onMounted } from 'vue';",
      "import { useRouter, useRoute } from 'vue-router';",
      `import { use${entityName}s } from '../../composables/use${entityName}s';`,
      `import type { ${entityName} } from '../../types/api-types';`,
      "import Card from 'primevue/card';",
      "import Button from 'primevue/button';",
      "import Tag from 'primevue/tag';",
    ];

    if (hasLifecycle) {
      imports.push(`import ${entityName}LifecycleActions from './${entityName}LifecycleActions.vue';`);
    }
    if (hasAudit) {
      imports.push(`import ${entityName}AuditViewer from './${entityName}AuditViewer.vue';`);
    }
    if (hasAssignment) {
      imports.push(`import ${entityName}AssignmentDialog from './${entityName}AssignmentDialog.vue';`);
    }

    return `<!-- Generated: components/${entityPlural}/${entityName}Detail.vue -->
<template>
  <div v-if="${entityLower}" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ ${entityLower}.${this.getTitleField(manifest)} }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(\`/${entityPlural}/\${${entityLower}.id}/edit\`)"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          @click="handleDelete"
          :loading="loading"
        />
      </div>
    </div>

    <div class="detail-grid">
      <Card class="detail-card">
        <template #title>Details</template>
        <template #content>
          <div class="detail-fields">
${fieldRows}
          </div>
        </template>
      </Card>

${hasLifecycle ? `      <Card class="detail-card">
        <template #title>Lifecycle</template>
        <template #content>
          <${entityName}LifecycleActions
            :${entityLower}="${entityLower}"
            @transition="handleTransition"
          />
        </template>
      </Card>` : ''}

${hasAssignment ? `      <Card class="detail-card">
        <template #title>Assignment</template>
        <template #content>
          <div class="assignment-info">
            <div class="detail-field">
              <label>Assigned To</label>
              <span>{{ ${entityLower}.assigned_to || 'Unassigned' }}</span>
            </div>
            <Button
              label="Reassign"
              icon="pi pi-user"
              @click="showAssignmentDialog = true"
            />
          </div>
        </template>
      </Card>

      <${entityName}AssignmentDialog
        v-model:visible="showAssignmentDialog"
        :${entityLower}-id="${entityLower}.id"
        @assigned="loadData"
      />` : ''}

${hasAudit ? `      <Card class="detail-card full-width">
        <template #title>Audit History</template>
        <template #content>
          <${entityName}AuditViewer :${entityLower}-id="${entityLower}.id" />
        </template>
      </Card>` : ''}
    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested ${entityLower} could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
${imports.join('\n')}

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading${hasLifecycle ? ', transition' : ''} } = use${entityName}s();

const ${entityLower} = ref<${entityName} | null>(null);
${hasAssignment ? 'const showAssignmentDialog = ref(false);' : ''}

const loadData = async () => {
  const id = route.params.id as string;
  ${entityLower}.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this ${entityLower}?')) return;

  await remove(${entityLower}.value!.id);
  router.push('/${entityPlural}');
};

${hasLifecycle ? `const handleTransition = async () => {
  await loadData();
};` : ''}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.detail-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-field label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.detail-field span {
  color: var(--text-color);
}

.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}
</style>
`;
  }

  private generateAssignmentDialog(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);
    const capitalizedPlural = entityPlural.charAt(0).toUpperCase() + entityPlural.slice(1);

    return `<!-- Generated: components/${entityPlural}/${entityName}AssignmentDialog.vue -->
<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    header="Assign ${entityName}"
    :style="{ width: '500px' }"
  >
    <form @submit.prevent="handleSubmit" class="assignment-form">
      <div class="form-field">
        <label for="assigned_to" class="required">Assign To</label>
        <InputText
          id="assigned_to"
          v-model="formData.assigned_to"
          :class="{ 'p-invalid': errors.assigned_to }"
          placeholder="User ID or email"
        />
        <small v-if="errors.assigned_to" class="p-error">{{ errors.assigned_to }}</small>
      </div>

      <div class="form-field">
        <label for="notes">Notes</label>
        <Textarea
          id="notes"
          v-model="formData.notes"
          rows="3"
          placeholder="Assignment notes (optional)"
        />
      </div>

      <div class="dialog-actions">
        <Button
          label="Cancel"
          severity="secondary"
          text
          @click="dialogVisible = false"
          :disabled="loading"
        />
        <Button
          type="submit"
          label="Assign"
          :loading="loading"
        />
      </div>
    </form>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { use${entityName}s } from '../../composables/use${entityName}s';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import Button from 'primevue/button';

interface Props {
  visible: boolean;
  ${entityLower}Id: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:visible': [value: boolean];
  'assigned': [];
}>();

const { assign, loading } = use${entityName}s();

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

const formData = reactive({
  assigned_to: '',
  notes: '',
});

const errors = reactive<Record<string, string>>({});

const handleSubmit = async () => {
  Object.keys(errors).forEach(key => delete errors[key]);

  try {
    await assign(props.${entityLower}Id, formData.assigned_to, formData.notes);
    emit('assigned');
    dialogVisible.value = false;
    formData.assigned_to = '';
    formData.notes = '';
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

watch(dialogVisible, (visible) => {
  if (!visible) {
    formData.assigned_to = '';
    formData.notes = '';
    Object.keys(errors).forEach(key => delete errors[key]);
  }
});
</script>

<style scoped>
.assignment-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  font-weight: 600;
  color: var(--text-color);
}

.form-field label.required::after {
  content: ' *';
  color: var(--red-500);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--surface-border);
}
</style>
`;
  }

  private generateAuditViewer(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);
    const capitalizedPlural = entityPlural.charAt(0).toUpperCase() + entityPlural.slice(1);

    return `<!-- Generated: components/${entityPlural}/${entityName}AuditViewer.vue -->
<template>
  <div class="audit-viewer">
    <DataTable
      :value="auditLog"
      :loading="loading"
      stripedRows
      paginator
      :rows="10"
    >
      <Column field="timestamp" header="Timestamp" sortable>
        <template #body="{ data }">
          {{ formatDateTime(data.timestamp) }}
        </template>
      </Column>

      <Column field="action" header="Action" sortable>
        <template #body="{ data }">
          <Tag :value="data.action" :severity="getActionSeverity(data.action)" />
        </template>
      </Column>

      <Column field="user" header="User" sortable>
        <template #body="{ data }">
          {{ data.user || 'System' }}
        </template>
      </Column>

      <Column field="changes" header="Changes">
        <template #body="{ data }">
          <div v-if="data.changes" class="changes">
            <div v-for="(change, key) in data.changes" :key="key" class="change-item">
              <strong>{{ key }}:</strong>
              <span class="old-value">{{ change.old }}</span>
              <i class="pi pi-arrow-right"></i>
              <span class="new-value">{{ change.new }}</span>
            </div>
          </div>
          <span v-else class="no-changes">No changes</span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { use${entityName}s } from '../../composables/use${entityName}s';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';

interface Props {
  ${entityLower}Id: string;
}

const props = defineProps<Props>();

const { getAuditTrail, loading } = use${entityName}s();
const auditLog = ref<any[]>([]);

const loadAuditLog = async () => {
  auditLog.value = await getAuditTrail(props.${entityLower}Id);
};

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString();
};

const getActionSeverity = (action: string) => {
  const severityMap: Record<string, string> = {
    created: 'success',
    updated: 'info',
    deleted: 'danger',
    transitioned: 'warning',
    assigned: 'info',
  };
  return severityMap[action] || 'secondary';
};

onMounted(() => {
  loadAuditLog();
});
</script>

<style scoped>
.audit-viewer {
  width: 100%;
}

.changes {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.old-value {
  color: var(--red-500);
  text-decoration: line-through;
}

.new-value {
  color: var(--green-500);
}

.no-changes {
  color: var(--text-color-secondary);
  font-style: italic;
}
</style>
`;
  }

  private generateLifecycleActions(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);
    const capitalizedPlural = entityPlural.charAt(0).toUpperCase() + entityPlural.slice(1);

    const lifecycle = manifest.lifecycle;
    if (!lifecycle) {
      return '<!-- No lifecycle defined -->';
    }

    const transitions = lifecycle.transitions || [];
    // Extract state names from state objects (states can be strings or objects with 'name' property)
    const states = (lifecycle.states || []).map((s: any) =>
      typeof s === 'string' ? s : s.name
    );

    return `<!-- Generated: components/${entityPlural}/${entityName}LifecycleActions.vue -->
<template>
  <div class="lifecycle-actions">
    <div class="current-status">
      <label>Current Status</label>
      <Tag
        :value="${entityLower}.status"
        :severity="getStatusSeverity(${entityLower}.status)"
        :class="\`status-\${${entityLower}.status}\`"
      />
    </div>

    <div v-if="availableTransitions.length > 0" class="transitions">
      <label>Available Actions</label>
      <div class="transition-buttons">
        <Button
          v-for="transition in availableTransitions"
          :key="transition.event"
          :label="formatTransitionLabel(transition.event)"
          :icon="getTransitionIcon(transition.event)"
          @click="handleTransition(transition.event)"
          :loading="loading"
          class="transition-button"
        />
      </div>
    </div>

    <div v-else class="no-transitions">
      <p>No actions available for current status</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { use${entityName}s } from '../../composables/use${entityName}s';
import type { ${entityName} } from '../../types/api-types';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

interface Props {
  ${entityLower}: ${entityName};
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'transition': [];
}>();

const { transition, loading } = use${entityName}s();

const transitions = ${JSON.stringify(transitions, null, 2)};

const availableTransitions = computed(() => {
  return transitions.filter(t => t.from === props.${entityLower}.status);
});

const handleTransition = async (event: string) => {
  if (!confirm(\`Are you sure you want to \${formatTransitionLabel(event).toLowerCase()}?\`)) {
    return;
  }

  try {
    await transition(props.${entityLower}.id, event);
    emit('transition');
  } catch (err) {
    console.error('Transition failed:', err);
  }
};

const formatTransitionLabel = (event: string) => {
  return event
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getTransitionIcon = (event: string) => {
  const iconMap: Record<string, string> = {
    start: 'pi pi-play',
    complete: 'pi pi-check',
    cancel: 'pi pi-times',
    approve: 'pi pi-check-circle',
    reject: 'pi pi-times-circle',
    escalate: 'pi pi-arrow-up',
    resolve: 'pi pi-check-square',
    close: 'pi pi-lock',
  };
  return iconMap[event] || 'pi pi-arrow-right';
};

const getStatusSeverity = (status: string) => {
  const severityMap: Record<string, string> = {
    ${states.map(s => `'${s}': '${this.getStatusSeverityForState(s)}'`).join(',\n    ')}
  };
  return severityMap[status] || 'secondary';
};
</script>

<style scoped>
.lifecycle-actions {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.current-status,
.transitions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.current-status label,
.transitions label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.transition-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.no-transitions {
  color: var(--text-color-secondary);
  font-style: italic;
}
</style>
`;
  }

  private generateComposableContent(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityLower = entityName.toLowerCase();
    const entityPlural = pluralize(entityLower);

    const capabilityMethods = this.generateCapabilityMethods(manifest);

    return `// Generated: composables/use${entityName}s.ts
import { ref, computed } from 'vue';
import { apiClient } from './useApiClient.js';
import { useToast } from 'primevue/usetoast';
import type { ${entityName}, Create${entityName}Request, Update${entityName}Request, PaginatedResponse } from '../types/api-types.js';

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
      const response = await apiClient.get('/api/${entityPlural}', { params: filters });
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
      const response = await apiClient.get(\`/api/${entityPlural}/\${id}\`);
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
      const response = await apiClient.post('/api/${entityPlural}', data);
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
      const response = await apiClient.patch(\`/api/${entityPlural}/\${id}\`, data);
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
      await apiClient.delete(\`/api/${entityPlural}/\${id}\`);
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
    const entityPlural = pluralize(manifest.entity.toLowerCase());

    // Assignment capability
    if (this.hasCapability(manifest, 'assignment')) {
      methods.push(`  const assign = async (id: string, assignedTo: string, notes?: string) => {
    loading.value = true;
    try {
      const response = await apiClient.post(\`/api/${entityPlural}/\${id}/assign\`, {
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
    const response = await apiClient.get(\`/api/${entityPlural}/\${id}/assignment-history\`);
    return response.data;
  };`);
    }

    // Audit capability
    if (this.hasCapability(manifest, 'audit')) {
      methods.push(`  const getAuditTrail = async (id: string) => {
    const response = await apiClient.get(\`/api/${entityPlural}/\${id}/audit\`);
    return response.data;
  };`);
    }

    // Lifecycle transitions
    if (manifest.lifecycle) {
      methods.push(`  const transition = async (id: string, transitionName: string, data?: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post(
        \`/api/${entityPlural}/\${id}/transitions/\${transitionName}\`,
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

  private generateApiClient(): GeneratedFile {
    return {
      filename: 'composables/useApiClient.ts',
      content: `// Generated: composables/useApiClient.ts
import axios from 'axios';
import { useAuth } from './useAuth.js';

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
  roles: string[];
}

export function useAuth() {
  // Development stub - provides mock user
  const user = ref<AuthUser | null>({
    id: 'dev-user-uuid',
    name: 'Dev User',
    email: 'dev@example.com',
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

  private generateRouter(): GeneratedFile {
    const routes = this.manifests.map(m => {
      const entityName = m.entity;
      const entityPlural = pluralize(entityName.toLowerCase());

      return `      {
        path: '${entityPlural}',
        name: '${entityPlural}',
        component: () => import('../components/${entityPlural}/${entityName}List.vue'),
        meta: { title: '${pluralize(entityName)}' },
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
import { useAuth } from '../composables/useAuth.js';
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

  private generateMainLayout(): GeneratedFile {
    const entities = this.manifests.map(m => ({
      name: m.entity,
      plural: pluralize(m.entity),
      route: `/${pluralize(m.entity)}`
    }));

    return {
      filename: 'layouts/MainLayout.vue',
      content: `<template>
  <div class="main-layout">
    <Header />
    <div class="layout-container">
      <Sidebar :entities="entities" />
      <main class="main-content">
        <router-view />
      </main>
    </div>
    <div class="chat-widget-container">
      <ChatWidget />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChatWidget } from '@cohesive/mcp/vue';
import Header from './Header.vue';
import Sidebar from './Sidebar.vue';

const entities = ${JSON.stringify(entities, null, 2)};
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.layout-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  background: #f5f5f5;
}

.chat-widget-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

/* Tablet and smaller */
@media (max-width: 768px) {
  .chat-widget-container {
    bottom: 16px;
    right: 16px;
  }
}

/* Mobile */
@media (max-width: 480px) {
  .chat-widget-container {
    bottom: 12px;
    right: 12px;
  }
}
</style>
`
    };
  }

  private formatAppName(appName: string): string {
    // Convert "emergency-mgmt" to "Emergency Management"
    // Convert "brca" to "BRCA"
    return appName
      .split('-')
      .map(word => {
        // Keep acronyms uppercase if they're all uppercase
        if (word.toUpperCase() === word && word.length > 1) {
          return word.toUpperCase();
        }
        // Capitalize first letter of each word
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }

  private generateHeader(): GeneratedFile {
    const appTitle = this.formatAppName(this.appName);

    return {
      filename: 'layouts/Header.vue',
      content: `<script setup lang="ts">
import cohesiveLogo from '@cohesive/ui/assets/logo.svg';
</script>

<template>
  <header class="header">
    <div class="header-content">
      <div class="header-left">
        <div class="logo">
          <img :src="cohesiveLogo" alt="Cohesive Logo" width="32" height="32" />
        </div>
        <div class="branding">
          <div class="platform-name">Cohesive</div>
          <div class="app-title">${appTitle}</div>
        </div>
      </div>
      <nav class="header-nav">
        <router-link to="/" class="nav-link">Dashboard</router-link>
        <span class="user-info">Admin</span>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: #1e293b;
  color: white;
  padding: 0 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  max-width: 1400px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
}

.branding {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.platform-name {
  font-size: 0.75rem;
  font-weight: 500;
  color: #3b82f6;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.app-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.2;
}

.header-nav {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-link {
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s;
  font-size: 0.875rem;
}

.nav-link:hover {
  color: white;
}

.user-info {
  color: #94a3b8;
  font-size: 0.875rem;
}
</style>
`
    };
  }

  private generateSidebar(): GeneratedFile {
    return {
      filename: 'layouts/Sidebar.vue',
      content: `<template>
  <aside class="sidebar">
    <nav class="sidebar-nav">
      <div v-for="entity in entities" :key="entity.name" class="nav-group">
        <router-link :to="entity.route" class="nav-item">
          <span class="nav-icon">📋</span>
          <span class="nav-text">{{ entity.plural }}</span>
        </router-link>
      </div>
    </nav>
  </aside>
</template>

<script setup lang="ts">
interface Entity {
  name: string;
  plural: string;
  route: string;
}

defineProps<{
  entities: Entity[];
}>();
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: white;
  border-right: 1px solid #e2e8f0;
  overflow-y: auto;
}

.sidebar-nav {
  padding: 1rem 0;
}

.nav-group {
  margin-bottom: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: #64748b;
  text-decoration: none;
  transition: all 0.2s;
  text-transform: capitalize;
}

.nav-item:hover {
  background: #f8fafc;
  color: #1e293b;
}

.nav-item.router-link-active {
  background: #eff6ff;
  color: #2563eb;
  border-right: 3px solid #2563eb;
}

.nav-icon {
  font-size: 1.25rem;
}

.nav-text {
  font-size: 0.875rem;
  font-weight: 500;
}
</style>
`
    };
  }

  private generateDashboard(): GeneratedFile {
    const entityCards = this.manifests.map(m => ({
      name: m.entity,
      plural: pluralize(m.entity),
      route: `/${pluralize(m.entity)}`,
      capabilities: m.capabilities.map(c => c.capability)
    }));

    return {
      filename: 'components/Dashboard.vue',
      content: `<template>
  <div class="dashboard">
    <h2 class="dashboard-title">Dashboard</h2>
    <div class="entity-grid">
      <router-link
        v-for="entity in entities"
        :key="entity.name"
        :to="entity.route"
        class="entity-card"
      >
        <h3 class="entity-name">{{ entity.plural }}</h3>
        <div class="entity-capabilities">
          <span
            v-for="cap in entity.capabilities"
            :key="cap"
            class="capability-badge"
          >
            {{ cap }}
          </span>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
const entities = ${JSON.stringify(entityCards, null, 2)};
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.dashboard-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 2rem;
}

.entity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.entity-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s;
}

.entity-card:hover {
  border-color: #2563eb;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
  transform: translateY(-2px);
}

.entity-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1rem 0;
  text-transform: capitalize;
}

.entity-capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.capability-badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}
</style>
`
    };
  }

  private generateTypeDefinitions(): GeneratedFile {
    const entityTypes: string[] = [];
    const requestTypes: string[] = [];

    // Generate types for each entity
    for (const manifest of this.manifests) {
      const entityName = manifest.entity;
      const fields = manifest.fields;

      // Base entity type
      const entityInterface = this.generateEntityInterface(entityName, fields, manifest);
      entityTypes.push(entityInterface);

      // Request types
      const createFields = fields.filter(f => !this.isSystemField(f.name));
      const createRequest = this.generateRequestInterface(`Create${entityName}Request`, createFields);
      requestTypes.push(createRequest);

      const updateRequest = this.generateRequestInterface(`Update${entityName}Request`, createFields, true);
      requestTypes.push(updateRequest);
    }

    const content = `// Generated: types/api-types.ts
// TypeScript type definitions for API entities

// Base entity types
${entityTypes.join('\n\n')}

// Request types
${requestTypes.join('\n\n')}

// Response types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Error types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}
`;

    return { filename: 'types/api-types.ts', content };
  }

  private generateEntityInterface(entityName: string, fields: FieldDefinition[], manifest: EntityManifest): string {
    const fieldLines = fields.map(field => {
      const tsType = this.mapFieldToTSType(field);
      const optional = field.required ? '' : '?';
      return `  ${field.name}${optional}: ${tsType};`;
    });

    // Add lifecycle state if present
    if (manifest.lifecycle) {
      // Extract state names (states can be strings or objects with 'name' property)
      const stateNames = manifest.lifecycle.states.map((s: any) =>
        typeof s === 'string' ? s : s.name
      );
      const states = stateNames.map(s => `'${s}'`).join(' | ');
      fieldLines.push(`  state: ${states};`);
    }

    return `export interface ${entityName} {
${fieldLines.join('\n')}
}`;
  }

  private generateRequestInterface(interfaceName: string, fields: FieldDefinition[], isUpdate: boolean = false): string {
    const fieldLines = fields.map(field => {
      const tsType = this.mapFieldToTSType(field);
      // For request types, all fields are optional because forms start with null/undefined values
      // Users fill in the form before submitting, so fields can be optional initially
      const optional = '?';
      return `  ${field.name}${optional}: ${tsType};`;
    });

    return `export interface ${interfaceName} {
${fieldLines.join('\n')}
}`;
  }

  private mapFieldToTSType(field: FieldDefinition): string {
    switch (field.type) {
      case 'string':
      case 'text':
      case 'uuid':
        return 'string';
      case 'number':
      case 'integer':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'date':
      case 'datetime':
        return 'string'; // ISO 8601 strings
      case 'enum':
        if (field.values && field.values.length > 0) {
          return field.values.map(v => `'${v}'`).join(' | ');
        }
        return 'string';
      case 'array':
        return 'string[]'; // Assuming array of strings
      default:
        return 'any';
    }
  }

  private generateMainApp(): GeneratedFile {
    return {
      filename: '../../runtime/ui/main.ts',
      content: `import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice';
import Aura from '@primeuix/themes/aura';
import App from './App.vue';
import router from '../../generated/web/router/index.js';

// Import order is critical: base → overrides → icons
// 1. Base design system (FIRST)
import '@cohesive/ui/styles/index.css';

// 2. App overrides (SECOND - overwrites base)
import '../../custom/styles/theme.css';
import '../../custom/styles/components.css';

// 3. PrimeIcons (LAST)
import 'primeicons/primeicons.css';

const app = createApp(App);
app.use(PrimeVue, {
  theme: {
    preset: Aura
  }
});
app.use(ToastService);
app.use(router);
app.mount('#app');
`
    };
  }

  private generateRootAppVue(): GeneratedFile {
    return {
      filename: '../../runtime/ui/App.vue',
      content: `<template>
  <router-view />
  <Toast />
</template>

<script setup lang="ts">
import Toast from 'primevue/toast';
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  min-height: 100vh;
}
</style>
`
    };
  }

  // Helper methods
  private hasCapability(manifest: EntityManifest, capability: string): boolean {
    return manifest.capabilities.some(c => c.capability === capability);
  }


  private formatFieldLabel(fieldName: string): string {
    return fieldName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private isSystemField(fieldName: string): boolean {
    const systemFields = [
      'id', 'created_at', 'updated_at', 'deleted_at',
      'created_by', 'updated_by', 'version'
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

  private generateDetailField(field: FieldDefinition, entityVar: string = 'entity'): string {
    const label = this.formatFieldLabel(field.name);
    const displayValue = this.getDetailDisplayValue(field, entityVar);

    return `            <div class="detail-field">
              <label>${label}</label>
              ${displayValue}
            </div>`;
  }

  private getDetailDisplayValue(field: FieldDefinition, entityVar: string = 'entity'): string {
    switch (field.type) {
      case 'enum':
        return `<Tag :value="${entityVar}.${field.name}" />`;
      case 'boolean':
        return `<Tag :value="${entityVar}.${field.name} ? 'Yes' : 'No'" :severity="${entityVar}.${field.name} ? 'success' : 'secondary'" />`;
      case 'date':
        return `<span>{{ new Date(${entityVar}.${field.name}).toLocaleDateString() }}</span>`;
      case 'datetime':
        return `<span>{{ new Date(${entityVar}.${field.name}).toLocaleString() }}</span>`;
      case 'reference':
        return `<RouterLink :to="\`/${pluralize(this.inferReferenceEntity(field.name).toLowerCase())}/\${${entityVar}.${field.name}}\`" class="link">
                {{ ${entityVar}.${field.name} }}
              </RouterLink>`;
      default:
        return `<span>{{ ${entityVar}.${field.name} }}</span>`;
    }
  }

  private getTitleField(manifest: EntityManifest): string {
    // Try to find a likely title field
    const titleCandidates = ['title', 'name', 'label', 'description'];

    for (const candidate of titleCandidates) {
      const field = manifest.fields.find(f => f.name === candidate);
      if (field) {
        return field.name;
      }
    }

    // Fallback to first non-system text field
    const firstTextField = manifest.fields.find(f =>
      !this.isSystemField(f.name) &&
      (f.type === 'string' || f.type === 'text')
    );

    return firstTextField?.name || 'id';
  }

  private getStatusSeverityForState(state: string): string {
    // Map common state patterns to PrimeVue severities
    const statePatterns: Record<string, string> = {
      // Success states
      completed: 'success',
      resolved: 'success',
      closed: 'success',
      approved: 'success',
      active: 'success',

      // Warning states
      pending: 'warning',
      in_progress: 'warning',
      assigned: 'warning',

      // Info states
      new: 'info',
      open: 'info',
      draft: 'info',

      // Danger states
      rejected: 'danger',
      cancelled: 'danger',
      failed: 'danger',
      escalated: 'danger',
    };

    return statePatterns[state.toLowerCase()] || 'secondary';
  }
}
