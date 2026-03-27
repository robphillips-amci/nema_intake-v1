<!-- Generated: components/disasterevents/DisasterEventForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit DisasterEvent' : 'Create DisasterEvent' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="disaster_number" class="required">Disaster Number</label>
            <InputText
              id="disaster_number"
              v-model="formData.disaster_number"
              :class="{ 'p-invalid': errors.disaster_number }"
              placeholder="FEMA disaster number (e.g., DR-4806-NC) or state disaster ID"
            />
            <small v-if="errors.disaster_number" class="p-error">{{ errors.disaster_number }}</small>
          </div>

          <div class="form-field">
            <label for="disaster_name" class="required">Disaster Name</label>
            <InputText
              id="disaster_name"
              v-model="formData.disaster_name"
              :class="{ 'p-invalid': errors.disaster_name }"
              placeholder="Human-readable name (e.g., Hurricane Milton, NC Flooding 2024)"
            />
            <small v-if="errors.disaster_name" class="p-error">{{ errors.disaster_name }}</small>
          </div>

          <div class="form-field">
            <label for="disaster_type" class="required">Disaster Type</label>
            <Select
              id="disaster_type"
              v-model="formData.disaster_type"
              :options="disaster_typeOptions"
              :class="{ 'p-invalid': errors.disaster_type }"
              placeholder="Select disaster type"
            />
            <small v-if="errors.disaster_type" class="p-error">{{ errors.disaster_type }}</small>
          </div>

          <div class="form-field">
            <label for="state_abbr" class="required">State Abbr</label>
            <InputText
              id="state_abbr"
              v-model="formData.state_abbr"
              :class="{ 'p-invalid': errors.state_abbr }"
              placeholder="State abbreviation (NC, FL, etc.)"
            />
            <small v-if="errors.state_abbr" class="p-error">{{ errors.state_abbr }}</small>
          </div>

          <div class="form-field">
            <label for="declared_counties" class="required">Declared Counties</label>
            <InputText
              id="declared_counties"
              v-model="formData.declared_counties"
              :class="{ 'p-invalid': errors.declared_counties }"
              placeholder="Counties included in the disaster declaration for Individual Assistance"
            />
            <small v-if="errors.declared_counties" class="p-error">{{ errors.declared_counties }}</small>
          </div>

          <div class="form-field">
            <label for="declaration_date" class="required">Declaration Date</label>
            <Calendar
              id="declaration_date"
              v-model="formData.declaration_date"
              
              :class="{ 'p-invalid': errors.declaration_date }"
              placeholder="Select declaration date"
            />
            <small v-if="errors.declaration_date" class="p-error">{{ errors.declaration_date }}</small>
          </div>

          <div class="form-field">
            <label for="incident_period_start" class="required">Incident Period Start</label>
            <Calendar
              id="incident_period_start"
              v-model="formData.incident_period_start"
              
              :class="{ 'p-invalid': errors.incident_period_start }"
              placeholder="Select incident period start"
            />
            <small v-if="errors.incident_period_start" class="p-error">{{ errors.incident_period_start }}</small>
          </div>

          <div class="form-field">
            <label for="incident_period_end" >Incident Period End</label>
            <Calendar
              id="incident_period_end"
              v-model="formData.incident_period_end"
              
              :class="{ 'p-invalid': errors.incident_period_end }"
              placeholder="Select incident period end"
            />
            <small v-if="errors.incident_period_end" class="p-error">{{ errors.incident_period_end }}</small>
          </div>

          <div class="form-field">
            <label for="intake_open_date" class="required">Intake Open Date</label>
            <Calendar
              id="intake_open_date"
              v-model="formData.intake_open_date"
              
              :class="{ 'p-invalid': errors.intake_open_date }"
              placeholder="Select intake open date"
            />
            <small v-if="errors.intake_open_date" class="p-error">{{ errors.intake_open_date }}</small>
          </div>

          <div class="form-field">
            <label for="intake_close_date" >Intake Close Date</label>
            <Calendar
              id="intake_close_date"
              v-model="formData.intake_close_date"
              
              :class="{ 'p-invalid': errors.intake_close_date }"
              placeholder="Select intake close date"
            />
            <small v-if="errors.intake_close_date" class="p-error">{{ errors.intake_close_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="fema_ia_available"
                v-model="formData.fema_ia_available"
                :binary="true"
              />
              <label for="fema_ia_available">Fema Ia Available</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="sba_loans_available"
                v-model="formData.sba_loans_available"
                :binary="true"
              />
              <label for="sba_loans_available">Sba Loans Available</label>
            </div>
          </div>

          <div class="form-field">
            <label for="welcome_message" >Welcome Message</label>
            <Textarea
              id="welcome_message"
              v-model="formData.welcome_message"
              rows="5"
              :class="{ 'p-invalid': errors.welcome_message }"
              placeholder="Custom welcome message for this disaster (from governor/county)"
            />
            <small v-if="errors.welcome_message" class="p-error">{{ errors.welcome_message }}</small>
          </div>

          <div class="form-field">
            <label for="contact_phone" >Contact Phone</label>
            <InputText
              id="contact_phone"
              v-model="formData.contact_phone"
              :class="{ 'p-invalid': errors.contact_phone }"
              placeholder="Local assistance hotline number"
            />
            <small v-if="errors.contact_phone" class="p-error">{{ errors.contact_phone }}</small>
          </div>

          <div class="form-field">
            <label for="drc_locations" >Drc Locations</label>
            <InputText
              id="drc_locations"
              v-model="formData.drc_locations"
              :class="{ 'p-invalid': errors.drc_locations }"
              placeholder="Array of Disaster Recovery Center addresses and hours"
            />
            <small v-if="errors.drc_locations" class="p-error">{{ errors.drc_locations }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_active"
                v-model="formData.is_active"
                :binary="true"
              />
              <label for="is_active">Is Active</label>
            </div>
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
import { useDisasterEvents } from '../../composables/useDisasterEvents';
import type { CreateDisasterEventRequest, UpdateDisasterEventRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useDisasterEvents();

const isEditMode = computed(() => !!route.params.id);
const disastereventId = computed(() => route.params.id as string);

const formData = reactive<CreateDisasterEventRequest>({
  disaster_number: '',
  disaster_name: '',
  disaster_type: null,
  state_abbr: '',
  declared_counties: null,
  declaration_date: new Date(),
  incident_period_start: new Date(),
  incident_period_end: new Date(),
  intake_open_date: new Date(),
  intake_close_date: new Date(),
  fema_ia_available: false,
  sba_loans_available: false,
  welcome_message: '',
  contact_phone: '',
  drc_locations: null,
  is_active: false
});

const errors = reactive<Record<string, string>>({});

const disaster_typeOptions = ['hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other'];

const loadDisasterEvent = async () => {
  if (isEditMode.value) {
    const disasterevent = await fetchOne(disastereventId.value);
    Object.assign(formData, disasterevent);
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

      const updateData: UpdateDisasterEventRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateDisasterEventRequest] = (formData as any)[key];
        }
      });
      await update(disastereventId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/disasterevents');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadDisasterEvent();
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