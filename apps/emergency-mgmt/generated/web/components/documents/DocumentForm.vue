<!-- Generated: components/documents/DocumentForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Document' : 'Create Document' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="title" class="required">Title</label>
            <InputText
              id="title"
              v-model="formData.title"
              :class="{ 'p-invalid': errors.title }"
              placeholder="Document title"
            />
            <small v-if="errors.title" class="p-error">{{ errors.title }}</small>
          </div>

          <div class="form-field">
            <label for="content" class="required">Content</label>
            <Textarea
              id="content"
              v-model="formData.content"
              rows="5"
              :class="{ 'p-invalid': errors.content }"
              placeholder="Document content"
            />
            <small v-if="errors.content" class="p-error">{{ errors.content }}</small>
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
            <label for="current_version" >Current Version</label>
            <InputNumber
              id="current_version"
              v-model="formData.current_version"
              :class="{ 'p-invalid': errors.current_version }"
              placeholder="Current version number"
            />
            <small v-if="errors.current_version" class="p-error">{{ errors.current_version }}</small>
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
import { useDocuments } from '../../composables/useDocuments';
import type { CreateDocumentRequest, UpdateDocumentRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDocuments();

const isEditMode = computed(() => !!route.params.id);
const documentId = computed(() => route.params.id as string);

const formData = reactive<CreateDocumentRequest>({
  title: '',
  content: '',
  document_type: null,
  current_version: 0
});

const errors = reactive<Record<string, string>>({});

const document_typeOptions = ['plan', 'procedure', 'report', 'training'];

const loadDocument = async () => {
  if (isEditMode.value) {
    const document = await fetchOne(documentId.value);
    Object.assign(formData, document);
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

      const updateData: UpdateDocumentRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDocumentRequest] = (formData as any)[key];
        }
      });
      await update(documentId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/documents');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDocument();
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