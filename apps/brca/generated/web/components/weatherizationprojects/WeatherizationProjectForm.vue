<!-- Generated: components/weatherizationprojects/WeatherizationProjectForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit WeatherizationProject' : 'Create WeatherizationProject' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="project_number" class="required">Project Number</label>
            <InputText
              id="project_number"
              v-model="formData.project_number"
              :class="{ 'p-invalid': errors.project_number }"
              placeholder="Enter project number"
            />
            <small v-if="errors.project_number" class="p-error">{{ errors.project_number }}</small>
          </div>

          <div class="form-field">
            <label for="property_address" class="required">Property Address</label>
            <InputText
              id="property_address"
              v-model="formData.property_address"
              :class="{ 'p-invalid': errors.property_address }"
              placeholder="Address of home being weatherized (PII - encrypted)"
            />
            <small v-if="errors.property_address" class="p-error">{{ errors.property_address }}</small>
          </div>

          <div class="form-field">
            <label for="property_type" class="required">Property Type</label>
            <Select
              id="property_type"
              v-model="formData.property_type"
              :options="property_typeOptions"
              :class="{ 'p-invalid': errors.property_type }"
              placeholder="Select property type"
            />
            <small v-if="errors.property_type" class="p-error">{{ errors.property_type }}</small>
          </div>

          <div class="form-field">
            <label for="homeowner_name" class="required">Homeowner Name</label>
            <InputText
              id="homeowner_name"
              v-model="formData.homeowner_name"
              :class="{ 'p-invalid': errors.homeowner_name }"
              placeholder="Enter homeowner name"
            />
            <small v-if="errors.homeowner_name" class="p-error">{{ errors.homeowner_name }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="ownership_verified"
                v-model="formData.ownership_verified"
                :binary="true"
              />
              <label for="ownership_verified">Ownership Verified</label>
            </div>
          </div>

          <div class="form-field">
            <label for="year_built" >Year Built</label>
            <InputNumber
              id="year_built"
              v-model="formData.year_built"
              :class="{ 'p-invalid': errors.year_built }"
              placeholder="Enter year built"
            />
            <small v-if="errors.year_built" class="p-error">{{ errors.year_built }}</small>
          </div>

          <div class="form-field">
            <label for="square_footage" >Square Footage</label>
            <InputNumber
              id="square_footage"
              v-model="formData.square_footage"
              :class="{ 'p-invalid': errors.square_footage }"
              placeholder="Enter square footage"
            />
            <small v-if="errors.square_footage" class="p-error">{{ errors.square_footage }}</small>
          </div>

          <div class="form-field">
            <label for="heating_fuel" >Heating Fuel</label>
            <Select
              id="heating_fuel"
              v-model="formData.heating_fuel"
              :options="heating_fuelOptions"
              :class="{ 'p-invalid': errors.heating_fuel }"
              placeholder="Select heating fuel"
            />
            <small v-if="errors.heating_fuel" class="p-error">{{ errors.heating_fuel }}</small>
          </div>

          <div class="form-field">
            <label for="application_date" class="required">Application Date</label>
            <Calendar
              id="application_date"
              v-model="formData.application_date"
              
              :class="{ 'p-invalid': errors.application_date }"
              placeholder="Select application date"
            />
            <small v-if="errors.application_date" class="p-error">{{ errors.application_date }}</small>
          </div>

          <div class="form-field">
            <label for="audit_scheduled_date" >Audit Scheduled Date</label>
            <Calendar
              id="audit_scheduled_date"
              v-model="formData.audit_scheduled_date"
              
              :class="{ 'p-invalid': errors.audit_scheduled_date }"
              placeholder="Select audit scheduled date"
            />
            <small v-if="errors.audit_scheduled_date" class="p-error">{{ errors.audit_scheduled_date }}</small>
          </div>

          <div class="form-field">
            <label for="audit_completed_date" >Audit Completed Date</label>
            <Calendar
              id="audit_completed_date"
              v-model="formData.audit_completed_date"
              
              :class="{ 'p-invalid': errors.audit_completed_date }"
              placeholder="Select audit completed date"
            />
            <small v-if="errors.audit_completed_date" class="p-error">{{ errors.audit_completed_date }}</small>
          </div>

          <div class="form-field">
            <label for="auditor_name" >Auditor Name</label>
            <InputText
              id="auditor_name"
              v-model="formData.auditor_name"
              :class="{ 'p-invalid': errors.auditor_name }"
              placeholder="Enter auditor name"
            />
            <small v-if="errors.auditor_name" class="p-error">{{ errors.auditor_name }}</small>
          </div>

          <div class="form-field">
            <label for="blower_door_pre_cfm" >Blower Door Pre Cfm</label>
            <InputText
              id="blower_door_pre_cfm"
              v-model="formData.blower_door_pre_cfm"
              :class="{ 'p-invalid': errors.blower_door_pre_cfm }"
              placeholder="Air leakage before work (CFM50)"
            />
            <small v-if="errors.blower_door_pre_cfm" class="p-error">{{ errors.blower_door_pre_cfm }}</small>
          </div>

          <div class="form-field">
            <label for="blower_door_post_cfm" >Blower Door Post Cfm</label>
            <InputText
              id="blower_door_post_cfm"
              v-model="formData.blower_door_post_cfm"
              :class="{ 'p-invalid': errors.blower_door_post_cfm }"
              placeholder="Air leakage after work (CFM50)"
            />
            <small v-if="errors.blower_door_post_cfm" class="p-error">{{ errors.blower_door_post_cfm }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_energy_savings_kwh" >Estimated Energy Savings Kwh</label>
            <InputText
              id="estimated_energy_savings_kwh"
              v-model="formData.estimated_energy_savings_kwh"
              :class="{ 'p-invalid': errors.estimated_energy_savings_kwh }"
              placeholder="Enter estimated energy savings kwh"
            />
            <small v-if="errors.estimated_energy_savings_kwh" class="p-error">{{ errors.estimated_energy_savings_kwh }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_energy_savings_therms" >Estimated Energy Savings Therms</label>
            <InputText
              id="estimated_energy_savings_therms"
              v-model="formData.estimated_energy_savings_therms"
              :class="{ 'p-invalid': errors.estimated_energy_savings_therms }"
              placeholder="Enter estimated energy savings therms"
            />
            <small v-if="errors.estimated_energy_savings_therms" class="p-error">{{ errors.estimated_energy_savings_therms }}</small>
          </div>

          <div class="form-field">
            <label for="estimated_cost_savings_annual" >Estimated Cost Savings Annual</label>
            <InputText
              id="estimated_cost_savings_annual"
              v-model="formData.estimated_cost_savings_annual"
              :class="{ 'p-invalid': errors.estimated_cost_savings_annual }"
              placeholder="Enter estimated cost savings annual"
            />
            <small v-if="errors.estimated_cost_savings_annual" class="p-error">{{ errors.estimated_cost_savings_annual }}</small>
          </div>

          <div class="form-field">
            <label for="measures" >Measures</label>
            <InputText
              id="measures"
              v-model="formData.measures"
              :class="{ 'p-invalid': errors.measures }"
              placeholder="Specific weatherization improvements with DOE codes"
            />
            <small v-if="errors.measures" class="p-error">{{ errors.measures }}</small>
          </div>

          <div class="form-field">
            <label for="total_estimated_cost" >Total Estimated Cost</label>
            <InputText
              id="total_estimated_cost"
              v-model="formData.total_estimated_cost"
              :class="{ 'p-invalid': errors.total_estimated_cost }"
              placeholder="Enter total estimated cost"
            />
            <small v-if="errors.total_estimated_cost" class="p-error">{{ errors.total_estimated_cost }}</small>
          </div>

          <div class="form-field">
            <label for="total_actual_cost" >Total Actual Cost</label>
            <InputText
              id="total_actual_cost"
              v-model="formData.total_actual_cost"
              :class="{ 'p-invalid': errors.total_actual_cost }"
              placeholder="Enter total actual cost"
            />
            <small v-if="errors.total_actual_cost" class="p-error">{{ errors.total_actual_cost }}</small>
          </div>

          <div class="form-field">
            <label for="safety_issues" >Safety Issues</label>
            <InputText
              id="safety_issues"
              v-model="formData.safety_issues"
              :class="{ 'p-invalid': errors.safety_issues }"
              placeholder="Safety issues found during audit"
            />
            <small v-if="errors.safety_issues" class="p-error">{{ errors.safety_issues }}</small>
          </div>

          <div class="form-field">
            <label for="contractor_id" >Contractor Id</label>
            <InputText
              id="contractor_id"
              v-model="formData.contractor_id"
              :class="{ 'p-invalid': errors.contractor_id }"
              placeholder="Reference to approved contractor"
            />
            <small v-if="errors.contractor_id" class="p-error">{{ errors.contractor_id }}</small>
          </div>

          <div class="form-field">
            <label for="contractor_name" >Contractor Name</label>
            <InputText
              id="contractor_name"
              v-model="formData.contractor_name"
              :class="{ 'p-invalid': errors.contractor_name }"
              placeholder="Enter contractor name"
            />
            <small v-if="errors.contractor_name" class="p-error">{{ errors.contractor_name }}</small>
          </div>

          <div class="form-field">
            <label for="work_order_issued_date" >Work Order Issued Date</label>
            <Calendar
              id="work_order_issued_date"
              v-model="formData.work_order_issued_date"
              
              :class="{ 'p-invalid': errors.work_order_issued_date }"
              placeholder="Select work order issued date"
            />
            <small v-if="errors.work_order_issued_date" class="p-error">{{ errors.work_order_issued_date }}</small>
          </div>

          <div class="form-field">
            <label for="work_start_date" >Work Start Date</label>
            <Calendar
              id="work_start_date"
              v-model="formData.work_start_date"
              
              :class="{ 'p-invalid': errors.work_start_date }"
              placeholder="Select work start date"
            />
            <small v-if="errors.work_start_date" class="p-error">{{ errors.work_start_date }}</small>
          </div>

          <div class="form-field">
            <label for="work_completion_date" >Work Completion Date</label>
            <Calendar
              id="work_completion_date"
              v-model="formData.work_completion_date"
              
              :class="{ 'p-invalid': errors.work_completion_date }"
              placeholder="Select work completion date"
            />
            <small v-if="errors.work_completion_date" class="p-error">{{ errors.work_completion_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="homeowner_signed_completion"
                v-model="formData.homeowner_signed_completion"
                :binary="true"
              />
              <label for="homeowner_signed_completion">Homeowner Signed Completion</label>
            </div>
          </div>

          <div class="form-field">
            <label for="qc_inspector_name" >Qc Inspector Name</label>
            <InputText
              id="qc_inspector_name"
              v-model="formData.qc_inspector_name"
              :class="{ 'p-invalid': errors.qc_inspector_name }"
              placeholder="Quality control inspector (must be different from auditor)"
            />
            <small v-if="errors.qc_inspector_name" class="p-error">{{ errors.qc_inspector_name }}</small>
          </div>

          <div class="form-field">
            <label for="qc_inspection_date" >Qc Inspection Date</label>
            <Calendar
              id="qc_inspection_date"
              v-model="formData.qc_inspection_date"
              
              :class="{ 'p-invalid': errors.qc_inspection_date }"
              placeholder="Select qc inspection date"
            />
            <small v-if="errors.qc_inspection_date" class="p-error">{{ errors.qc_inspection_date }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="qc_passed"
                v-model="formData.qc_passed"
                :binary="true"
              />
              <label for="qc_passed">Qc Passed</label>
            </div>
          </div>

          <div class="form-field">
            <label for="qc_issues" >Qc Issues</label>
            <Textarea
              id="qc_issues"
              v-model="formData.qc_issues"
              rows="5"
              :class="{ 'p-invalid': errors.qc_issues }"
              placeholder="Issues found during QC inspection"
            />
            <small v-if="errors.qc_issues" class="p-error">{{ errors.qc_issues }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="qc_issues_resolved"
                v-model="formData.qc_issues_resolved"
                :binary="true"
              />
              <label for="qc_issues_resolved">Qc Issues Resolved</label>
            </div>
          </div>

          <div class="form-field">
            <label for="payment_status" >Payment Status</label>
            <Select
              id="payment_status"
              v-model="formData.payment_status"
              :options="payment_statusOptions"
              :class="{ 'p-invalid': errors.payment_status }"
              placeholder="Select payment status"
            />
            <small v-if="errors.payment_status" class="p-error">{{ errors.payment_status }}</small>
          </div>

          <div class="form-field">
            <label for="invoice_amount" >Invoice Amount</label>
            <InputText
              id="invoice_amount"
              v-model="formData.invoice_amount"
              :class="{ 'p-invalid': errors.invoice_amount }"
              placeholder="Enter invoice amount"
            />
            <small v-if="errors.invoice_amount" class="p-error">{{ errors.invoice_amount }}</small>
          </div>

          <div class="form-field">
            <label for="invoice_date" >Invoice Date</label>
            <Calendar
              id="invoice_date"
              v-model="formData.invoice_date"
              
              :class="{ 'p-invalid': errors.invoice_date }"
              placeholder="Select invoice date"
            />
            <small v-if="errors.invoice_date" class="p-error">{{ errors.invoice_date }}</small>
          </div>

          <div class="form-field">
            <label for="payment_date" >Payment Date</label>
            <Calendar
              id="payment_date"
              v-model="formData.payment_date"
              
              :class="{ 'p-invalid': errors.payment_date }"
              placeholder="Select payment date"
            />
            <small v-if="errors.payment_date" class="p-error">{{ errors.payment_date }}</small>
          </div>

          <div class="form-field">
            <label for="funding_source" class="required">Funding Source</label>
            <Select
              id="funding_source"
              v-model="formData.funding_source"
              :options="funding_sourceOptions"
              :class="{ 'p-invalid': errors.funding_source }"
              placeholder="Select funding source"
            />
            <small v-if="errors.funding_source" class="p-error">{{ errors.funding_source }}</small>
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
            <label for="cancellation_reason" >Cancellation Reason</label>
            <Textarea
              id="cancellation_reason"
              v-model="formData.cancellation_reason"
              rows="5"
              :class="{ 'p-invalid': errors.cancellation_reason }"
              placeholder="Enter cancellation reason"
            />
            <small v-if="errors.cancellation_reason" class="p-error">{{ errors.cancellation_reason }}</small>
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
import { useWeatherizationProjects } from '../../composables/useWeatherizationProjects';
import type { CreateWeatherizationProjectRequest, UpdateWeatherizationProjectRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useWeatherizationProjects();

const isEditMode = computed(() => !!route.params.id);
const weatherizationprojectId = computed(() => route.params.id as string);

const formData = reactive<CreateWeatherizationProjectRequest>({
  project_number: '',
  property_address: '',
  property_type: null,
  homeowner_name: '',
  ownership_verified: false,
  year_built: 0,
  square_footage: 0,
  heating_fuel: null,
  application_date: new Date(),
  audit_scheduled_date: new Date(),
  audit_completed_date: new Date(),
  auditor_name: '',
  blower_door_pre_cfm: null,
  blower_door_post_cfm: null,
  estimated_energy_savings_kwh: null,
  estimated_energy_savings_therms: null,
  estimated_cost_savings_annual: null,
  measures: null,
  total_estimated_cost: null,
  total_actual_cost: null,
  safety_issues: null,
  contractor_id: '',
  contractor_name: '',
  work_order_issued_date: new Date(),
  work_start_date: new Date(),
  work_completion_date: new Date(),
  homeowner_signed_completion: false,
  qc_inspector_name: '',
  qc_inspection_date: new Date(),
  qc_passed: false,
  qc_issues: '',
  qc_issues_resolved: false,
  payment_status: null,
  invoice_amount: null,
  invoice_date: new Date(),
  payment_date: new Date(),
  funding_source: null,
  status: null,
  cancellation_reason: ''
});

const errors = reactive<Record<string, string>>({});

const property_typeOptions = ['single_family', 'manufactured_home', 'multi_family', 'apartment'];
const heating_fuelOptions = ['natural_gas', 'electricity', 'propane', 'fuel_oil', 'wood', 'other'];
const payment_statusOptions = ['not_started', 'invoice_received', 'invoice_approved', 'payment_pending', 'paid'];
const funding_sourceOptions = ['weatherization_doe', 'weatherization_liheap', 'weatherization_combo'];
const statusOptions = ['applied', 'audit_scheduled', 'audited', 'approved', 'contractor_assigned', 'work_in_progress', 'work_completed', 'qc_inspection_scheduled', 'qc_passed', 'qc_failed', 'payment_approved', 'closed', 'cancelled'];

const loadWeatherizationProject = async () => {
  if (isEditMode.value) {
    const weatherizationproject = await fetchOne(weatherizationprojectId.value);
    Object.assign(formData, weatherizationproject);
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

      const updateData: UpdateWeatherizationProjectRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateWeatherizationProjectRequest] = (formData as any)[key];
        }
      });
      await update(weatherizationprojectId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/weatherizationprojects');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadWeatherizationProject();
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