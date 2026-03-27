<!-- Generated: components/documentations/DocumentationForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Documentation' : 'Create Documentation' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="project_worksheet_id" class="required">Project Worksheet Id</label>
            <InputText
              id="project_worksheet_id"
              v-model="formData.project_worksheet_id"
              :class="{ 'p-invalid': errors.project_worksheet_id }"
              placeholder="Project Worksheet this document supports"
            />
            <small v-if="errors.project_worksheet_id" class="p-error">{{ errors.project_worksheet_id }}</small>
          </div>

          <div class="form-field">
            <label for="document_type" class="required">Document Type</label>
            <Select
              id="document_type"
              v-model="formData.document_type"
              :options="document_typeOptions"
              :class="{ 'p-invalid': errors.document_type }"
              placeholder="Select document type"
            />
            <small v-if="errors.document_type" class="p-error">{{ errors.document_type }}</small>
          </div>

          <div class="form-field">
            <label for="file_name" class="required">File Name</label>
            <InputText
              id="file_name"
              v-model="formData.file_name"
              :class="{ 'p-invalid': errors.file_name }"
              placeholder="Original file name"
            />
            <small v-if="errors.file_name" class="p-error">{{ errors.file_name }}</small>
          </div>

          <div class="form-field">
            <label for="file_reference" class="required">File Reference</label>
            <InputText
              id="file_reference"
              v-model="formData.file_reference"
              :class="{ 'p-invalid': errors.file_reference }"
              placeholder="File storage path or reference"
            />
            <small v-if="errors.file_reference" class="p-error">{{ errors.file_reference }}</small>
          </div>

          <div class="form-field">
            <label for="upload_date" >Upload Date</label>
            <Calendar
              id="upload_date"
              v-model="formData.upload_date"
              
              :class="{ 'p-invalid': errors.upload_date }"
              placeholder="Select upload date"
            />
            <small v-if="errors.upload_date" class="p-error">{{ errors.upload_date }}</small>
          </div>

          <div class="form-field">
            <label for="uploaded_by" class="required">Uploaded By</label>
            <InputText
              id="uploaded_by"
              v-model="formData.uploaded_by"
              :class="{ 'p-invalid': errors.uploaded_by }"
              placeholder="User who uploaded the document"
            />
            <small v-if="errors.uploaded_by" class="p-error">{{ errors.uploaded_by }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Document description or notes"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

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
import { useDocumentations } from '../../composables/useDocumentations';
import type { CreateDocumentationRequest, UpdateDocumentationRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDocumentations();

const isEditMode = computed(() => !!route.params.id);
const documentationId = computed(() => route.params.id as string);

const formData = reactive<CreateDocumentationRequest>({
  project_worksheet_id: null,
  document_type: null,
  file_name: '',
  file_reference: '',
  upload_date: new Date(),
  uploaded_by: '',
  description: ''
});

const errors = reactive<Record<string, string>>({});

const document_typeOptions = ['invoice', 'payroll', 'timesheets', 'photos', 'contracts', 'force_account', 'insurance_policy', 'procurement', 'other'];

const loadDocumentation = async () => {
  if (isEditMode.value) {
    const documentation = await fetchOne(documentationId.value);
    Object.assign(formData, documentation);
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

      const updateData: UpdateDocumentationRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDocumentationRequest] = (formData as any)[key];
        }
      });
      await update(documentationId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/documentations');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDocumentation();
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
</style>