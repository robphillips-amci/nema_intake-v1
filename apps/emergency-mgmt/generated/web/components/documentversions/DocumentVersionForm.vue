<!-- Generated: components/documentversions/DocumentVersionForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit DocumentVersion' : 'Create DocumentVersion' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="document_ref" class="required">Document Ref</label>
            <InputText
              id="document_ref"
              v-model="formData.document_ref"
              :class="{ 'p-invalid': errors.document_ref }"
              placeholder="Reference to parent Document"
            />
            <small v-if="errors.document_ref" class="p-error">{{ errors.document_ref }}</small>
          </div>

          <div class="form-field">
            <label for="version_number" class="required">Version Number</label>
            <InputNumber
              id="version_number"
              v-model="formData.version_number"
              :class="{ 'p-invalid': errors.version_number }"
              placeholder="Version number for this Document"
            />
            <small v-if="errors.version_number" class="p-error">{{ errors.version_number }}</small>
          </div>

          <div class="form-field">
            <label for="content" class="required">Content</label>
            <Textarea
              id="content"
              v-model="formData.content"
              rows="5"
              :class="{ 'p-invalid': errors.content }"
              placeholder="Document content at this version"
            />
            <small v-if="errors.content" class="p-error">{{ errors.content }}</small>
          </div>

          <div class="form-field">
            <label for="change_summary" >Change Summary</label>
            <Textarea
              id="change_summary"
              v-model="formData.change_summary"
              rows="5"
              :class="{ 'p-invalid': errors.change_summary }"
              placeholder="Summary of changes in this version"
            />
            <small v-if="errors.change_summary" class="p-error">{{ errors.change_summary }}</small>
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
import { useDocumentVersions } from '../../composables/useDocumentVersions';
import type { CreateDocumentVersionRequest, UpdateDocumentVersionRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDocumentVersions();

const isEditMode = computed(() => !!route.params.id);
const documentversionId = computed(() => route.params.id as string);

const formData = reactive<CreateDocumentVersionRequest>({
  document_ref: null,
  version_number: 0,
  content: '',
  change_summary: ''
});

const errors = reactive<Record<string, string>>({});



const loadDocumentVersion = async () => {
  if (isEditMode.value) {
    const documentversion = await fetchOne(documentversionId.value);
    Object.assign(formData, documentversion);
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

      const updateData: UpdateDocumentVersionRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDocumentVersionRequest] = (formData as any)[key];
        }
      });
      await update(documentversionId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/documentversions');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDocumentVersion();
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