<!-- Generated: components/damageassessments/DamageAssessmentAssignmentDialog.vue -->
<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    header="Assign DamageAssessment"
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
import { useDamageAssessments } from '../../composables/useDamageAssessments';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import Button from 'primevue/button';

interface Props {
  visible: boolean;
  damageassessmentId: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:visible': [value: boolean];
  'assigned': [];
}>();

const { assign, loading } = useDamageAssessments();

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
    await assign(props.damageassessmentId, formData.assigned_to, formData.notes);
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
