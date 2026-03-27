<!-- Generated: components/tasks/TaskForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit Task' : 'Create Task' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="task_number" class="required">Task Number</label>
            <InputText
              id="task_number"
              v-model="formData.task_number"
              :class="{ 'p-invalid': errors.task_number }"
              placeholder="Enter task number"
            />
            <small v-if="errors.task_number" class="p-error">{{ errors.task_number }}</small>
          </div>

          <div class="form-field">
            <label for="subject" class="required">Subject</label>
            <InputText
              id="subject"
              v-model="formData.subject"
              :class="{ 'p-invalid': errors.subject }"
              placeholder="Brief description of task"
            />
            <small v-if="errors.subject" class="p-error">{{ errors.subject }}</small>
          </div>

          <div class="form-field">
            <label for="description" >Description</label>
            <Textarea
              id="description"
              v-model="formData.description"
              rows="5"
              :class="{ 'p-invalid': errors.description }"
              placeholder="Detailed instructions or context"
            />
            <small v-if="errors.description" class="p-error">{{ errors.description }}</small>
          </div>

          <div class="form-field">
            <label for="task_type" class="required">Task Type</label>
            <Select
              id="task_type"
              v-model="formData.task_type"
              :options="task_typeOptions"
              :class="{ 'p-invalid': errors.task_type }"
              placeholder="Select task type"
            />
            <small v-if="errors.task_type" class="p-error">{{ errors.task_type }}</small>
          </div>

          <div class="form-field">
            <label for="priority" class="required">Priority</label>
            <Select
              id="priority"
              v-model="formData.priority"
              :options="priorityOptions"
              :class="{ 'p-invalid': errors.priority }"
              placeholder="Select priority"
            />
            <small v-if="errors.priority" class="p-error">{{ errors.priority }}</small>
          </div>

          <div class="form-field">
            <label for="status" class="required">Status</label>
            <Select
              id="status"
              v-model="formData.status"
              :options="statusOptions"
              :class="{ 'p-invalid': errors.status }"
              placeholder="Select status"
            />
            <small v-if="errors.status" class="p-error">{{ errors.status }}</small>
          </div>

          <div class="form-field">
            <label for="created_date" class="required">Created Date</label>
            <Calendar
              id="created_date"
              v-model="formData.created_date"
              showTime
              :class="{ 'p-invalid': errors.created_date }"
              placeholder="Select created date"
            />
            <small v-if="errors.created_date" class="p-error">{{ errors.created_date }}</small>
          </div>

          <div class="form-field">
            <label for="due_date" >Due Date</label>
            <Calendar
              id="due_date"
              v-model="formData.due_date"
              
              :class="{ 'p-invalid': errors.due_date }"
              placeholder="Select due date"
            />
            <small v-if="errors.due_date" class="p-error">{{ errors.due_date }}</small>
          </div>

          <div class="form-field">
            <label for="days_until_due" >Days Until Due</label>
            <InputNumber
              id="days_until_due"
              v-model="formData.days_until_due"
              :class="{ 'p-invalid': errors.days_until_due }"
              placeholder="Negative if overdue"
            />
            <small v-if="errors.days_until_due" class="p-error">{{ errors.days_until_due }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="overdue"
                v-model="formData.overdue"
                :binary="true"
              />
              <label for="overdue">Overdue</label>
            </div>
          </div>

          <div class="form-field">
            <label for="completed_date" >Completed Date</label>
            <Calendar
              id="completed_date"
              v-model="formData.completed_date"
              showTime
              :class="{ 'p-invalid': errors.completed_date }"
              placeholder="Select completed date"
            />
            <small v-if="errors.completed_date" class="p-error">{{ errors.completed_date }}</small>
          </div>

          <div class="form-field">
            <label for="completed_by" >Completed By</label>
            <InputText
              id="completed_by"
              v-model="formData.completed_by"
              :class="{ 'p-invalid': errors.completed_by }"
              placeholder="Enter completed by"
            />
            <small v-if="errors.completed_by" class="p-error">{{ errors.completed_by }}</small>
          </div>

          <div class="form-field">
            <label for="completion_notes" >Completion Notes</label>
            <Textarea
              id="completion_notes"
              v-model="formData.completion_notes"
              rows="5"
              :class="{ 'p-invalid': errors.completion_notes }"
              placeholder="Notes about how task was completed"
            />
            <small v-if="errors.completion_notes" class="p-error">{{ errors.completion_notes }}</small>
          </div>

          <div class="form-field">
            <label for="waiting_reason" >Waiting Reason</label>
            <Textarea
              id="waiting_reason"
              v-model="formData.waiting_reason"
              rows="5"
              :class="{ 'p-invalid': errors.waiting_reason }"
              placeholder="Why task is in 'waiting' status"
            />
            <small v-if="errors.waiting_reason" class="p-error">{{ errors.waiting_reason }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="escalated"
                v-model="formData.escalated"
                :binary="true"
              />
              <label for="escalated">Escalated</label>
            </div>
          </div>

          <div class="form-field">
            <label for="escalated_to" >Escalated To</label>
            <InputText
              id="escalated_to"
              v-model="formData.escalated_to"
              :class="{ 'p-invalid': errors.escalated_to }"
              placeholder="Supervisor or manager escalated to"
            />
            <small v-if="errors.escalated_to" class="p-error">{{ errors.escalated_to }}</small>
          </div>

          <div class="form-field">
            <label for="escalation_date" >Escalation Date</label>
            <Calendar
              id="escalation_date"
              v-model="formData.escalation_date"
              showTime
              :class="{ 'p-invalid': errors.escalation_date }"
              placeholder="Select escalation date"
            />
            <small v-if="errors.escalation_date" class="p-error">{{ errors.escalation_date }}</small>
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
import { useTasks } from '../../composables/useTasks';
import type { CreateTaskRequest, UpdateTaskRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useTasks();

const isEditMode = computed(() => !!route.params.id);
const taskId = computed(() => route.params.id as string);

const formData = reactive<CreateTaskRequest>({
  task_number: '',
  subject: '',
  description: '',
  task_type: null,
  priority: null,
  status: null,
  created_date: new Date(),
  due_date: new Date(),
  days_until_due: 0,
  overdue: false,
  completed_date: new Date(),
  completed_by: '',
  completion_notes: '',
  waiting_reason: '',
  escalated: false,
  escalated_to: '',
  escalation_date: new Date()
});

const errors = reactive<Record<string, string>>({});

const task_typeOptions = ['follow_up', 'documentation', 'recertification', 'inspection', 'home_visit', 'appointment_scheduling', 'approval_required', 'deadline_approaching', 'system_generated', 'manual'];
const priorityOptions = ['low', 'normal', 'high', 'urgent'];
const statusOptions = ['pending', 'in_progress', 'waiting', 'completed', 'cancelled'];

const loadTask = async () => {
  if (isEditMode.value) {
    const task = await fetchOne(taskId.value);
    Object.assign(formData, task);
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

      const updateData: UpdateTaskRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateTaskRequest] = (formData as any)[key];
        }
      });
      await update(taskId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/tasks');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadTask();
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