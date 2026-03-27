<!-- Generated: components/survivorhouseholds/SurvivorHouseholdForm.vue -->
<template>
  <div class="entity-form">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Edit SurvivorHousehold' : 'Create SurvivorHousehold' }}</h2>
    </div>

    <Card>
      <template #content>
        <form @submit.prevent="handleSubmit" class="form-grid">
          <div class="form-field">
            <label for="disaster_event_id" class="required">Disaster Event Id</label>
            <InputText
              id="disaster_event_id"
              v-model="formData.disaster_event_id"
              :class="{ 'p-invalid': errors.disaster_event_id }"
              placeholder="Enter disaster event id"
            />
            <small v-if="errors.disaster_event_id" class="p-error">{{ errors.disaster_event_id }}</small>
          </div>

          <div class="form-field">
            <label for="household_number" class="required">Household Number</label>
            <InputText
              id="household_number"
              v-model="formData.household_number"
              :class="{ 'p-invalid': errors.household_number }"
              placeholder="Auto-generated household identifier"
            />
            <small v-if="errors.household_number" class="p-error">{{ errors.household_number }}</small>
          </div>

          <div class="form-field">
            <label for="head_survivor_id" >Head Survivor Id</label>
            <InputText
              id="head_survivor_id"
              v-model="formData.head_survivor_id"
              :class="{ 'p-invalid': errors.head_survivor_id }"
              placeholder="The head of household (primary applicant)"
            />
            <small v-if="errors.head_survivor_id" class="p-error">{{ errors.head_survivor_id }}</small>
          </div>

          <div class="form-field">
            <label for="household_size" class="required">Household Size</label>
            <InputNumber
              id="household_size"
              v-model="formData.household_size"
              :class="{ 'p-invalid': errors.household_size }"
              placeholder="Enter household size"
            />
            <small v-if="errors.household_size" class="p-error">{{ errors.household_size }}</small>
          </div>

          <div class="form-field">
            <label for="damaged_address" class="required">Damaged Address</label>
            <Textarea
              id="damaged_address"
              v-model="formData.damaged_address"
              rows="5"
              :class="{ 'p-invalid': errors.damaged_address }"
              placeholder="Address of the damaged property"
            />
            <small v-if="errors.damaged_address" class="p-error">{{ errors.damaged_address }}</small>
          </div>

          <div class="form-field">
            <label for="damaged_address_county" class="required">Damaged Address County</label>
            <InputText
              id="damaged_address_county"
              v-model="formData.damaged_address_county"
              :class="{ 'p-invalid': errors.damaged_address_county }"
              placeholder="County of the damaged property (for eligibility)"
            />
            <small v-if="errors.damaged_address_county" class="p-error">{{ errors.damaged_address_county }}</small>
          </div>

          <div class="form-field">
            <label for="damaged_address_state" class="required">Damaged Address State</label>
            <InputText
              id="damaged_address_state"
              v-model="formData.damaged_address_state"
              :class="{ 'p-invalid': errors.damaged_address_state }"
              placeholder="Enter damaged address state"
            />
            <small v-if="errors.damaged_address_state" class="p-error">{{ errors.damaged_address_state }}</small>
          </div>

          <div class="form-field">
            <label for="damaged_address_zip" class="required">Damaged Address Zip</label>
            <InputText
              id="damaged_address_zip"
              v-model="formData.damaged_address_zip"
              :class="{ 'p-invalid': errors.damaged_address_zip }"
              placeholder="Enter damaged address zip"
            />
            <small v-if="errors.damaged_address_zip" class="p-error">{{ errors.damaged_address_zip }}</small>
          </div>

          <div class="form-field">
            <label for="current_address" >Current Address</label>
            <Textarea
              id="current_address"
              v-model="formData.current_address"
              rows="5"
              :class="{ 'p-invalid': errors.current_address }"
              placeholder="Where the household is currently staying (if displaced)"
            />
            <small v-if="errors.current_address" class="p-error">{{ errors.current_address }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="is_displaced"
                v-model="formData.is_displaced"
                :binary="true"
              />
              <label for="is_displaced">Is Displaced</label>
            </div>
          </div>

          <div class="form-field">
            <label for="owns_or_rents" class="required">Owns Or Rents</label>
            <Select
              id="owns_or_rents"
              v-model="formData.owns_or_rents"
              :options="owns_or_rentsOptions"
              :class="{ 'p-invalid': errors.owns_or_rents }"
              placeholder="Select owns or rents"
            />
            <small v-if="errors.owns_or_rents" class="p-error">{{ errors.owns_or_rents }}</small>
          </div>

          <div class="form-field">
            <label for="damage_level" class="required">Damage Level</label>
            <Select
              id="damage_level"
              v-model="formData.damage_level"
              :options="damage_levelOptions"
              :class="{ 'p-invalid': errors.damage_level }"
              placeholder="Select damage level"
            />
            <small v-if="errors.damage_level" class="p-error">{{ errors.damage_level }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="home_habitable"
                v-model="formData.home_habitable"
                :binary="true"
              />
              <label for="home_habitable">Home Habitable</label>
            </div>
          </div>

          <div class="form-field">
            <label for="water_damage_height" >Water Damage Height</label>
            <Select
              id="water_damage_height"
              v-model="formData.water_damage_height"
              :options="water_damage_heightOptions"
              :class="{ 'p-invalid': errors.water_damage_height }"
              placeholder="Select water damage height"
            />
            <small v-if="errors.water_damage_height" class="p-error">{{ errors.water_damage_height }}</small>
          </div>

          <div class="form-field">
            <label for="pre_disaster_annual_income" class="required">Pre Disaster Annual Income</label>
            <InputText
              id="pre_disaster_annual_income"
              v-model="formData.pre_disaster_annual_income"
              :class="{ 'p-invalid': errors.pre_disaster_annual_income }"
              placeholder="Total household income before the disaster"
            />
            <small v-if="errors.pre_disaster_annual_income" class="p-error">{{ errors.pre_disaster_annual_income }}</small>
          </div>

          <div class="form-field">
            <label for="current_annual_income" >Current Annual Income</label>
            <InputText
              id="current_annual_income"
              v-model="formData.current_annual_income"
              :class="{ 'p-invalid': errors.current_annual_income }"
              placeholder="Current household income (if changed due to disaster)"
            />
            <small v-if="errors.current_annual_income" class="p-error">{{ errors.current_annual_income }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="income_verified"
                v-model="formData.income_verified"
                :binary="true"
              />
              <label for="income_verified">Income Verified</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_snap"
                v-model="formData.receives_snap"
                :binary="true"
              />
              <label for="receives_snap">Receives Snap</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_tanf"
                v-model="formData.receives_tanf"
                :binary="true"
              />
              <label for="receives_tanf">Receives Tanf</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="receives_ssi"
                v-model="formData.receives_ssi"
                :binary="true"
              />
              <label for="receives_ssi">Receives Ssi</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_homeowners_insurance"
                v-model="formData.has_homeowners_insurance"
                :binary="true"
              />
              <label for="has_homeowners_insurance">Has Homeowners Insurance</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_flood_insurance"
                v-model="formData.has_flood_insurance"
                :binary="true"
              />
              <label for="has_flood_insurance">Has Flood Insurance</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_renters_insurance"
                v-model="formData.has_renters_insurance"
                :binary="true"
              />
              <label for="has_renters_insurance">Has Renters Insurance</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="insurance_claim_filed"
                v-model="formData.insurance_claim_filed"
                :binary="true"
              />
              <label for="insurance_claim_filed">Insurance Claim Filed</label>
            </div>
          </div>

          <div class="form-field">
            <label for="insurance_settlement_amount" >Insurance Settlement Amount</label>
            <InputText
              id="insurance_settlement_amount"
              v-model="formData.insurance_settlement_amount"
              :class="{ 'p-invalid': errors.insurance_settlement_amount }"
              placeholder="Amount received from insurance (for DOB calculation)"
            />
            <small v-if="errors.insurance_settlement_amount" class="p-error">{{ errors.insurance_settlement_amount }}</small>
          </div>

          <div class="form-field">
            <label for="insurance_claim_status" >Insurance Claim Status</label>
            <Select
              id="insurance_claim_status"
              v-model="formData.insurance_claim_status"
              :options="insurance_claim_statusOptions"
              :class="{ 'p-invalid': errors.insurance_claim_status }"
              placeholder="Select insurance claim status"
            />
            <small v-if="errors.insurance_claim_status" class="p-error">{{ errors.insurance_claim_status }}</small>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="personal_property_damaged"
                v-model="formData.personal_property_damaged"
                :binary="true"
              />
              <label for="personal_property_damaged">Personal Property Damaged</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="vehicle_damaged"
                v-model="formData.vehicle_damaged"
                :binary="true"
              />
              <label for="vehicle_damaged">Vehicle Damaged</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_disaster_related_death"
                v-model="formData.has_disaster_related_death"
                :binary="true"
              />
              <label for="has_disaster_related_death">Has Disaster Related Death</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="needs_temporary_housing"
                v-model="formData.needs_temporary_housing"
                :binary="true"
              />
              <label for="needs_temporary_housing">Needs Temporary Housing</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="needs_home_repair"
                v-model="formData.needs_home_repair"
                :binary="true"
              />
              <label for="needs_home_repair">Needs Home Repair</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_medical_needs"
                v-model="formData.has_medical_needs"
                :binary="true"
              />
              <label for="has_medical_needs">Has Medical Needs</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="has_childcare_needs"
                v-model="formData.has_childcare_needs"
                :binary="true"
              />
              <label for="has_childcare_needs">Has Childcare Needs</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="employment_impacted"
                v-model="formData.employment_impacted"
                :binary="true"
              />
              <label for="employment_impacted">Employment Impacted</label>
            </div>
          </div>

          <div class="form-field full-width">
            <div class="checkbox-field">
              <Checkbox
                id="consent_share_information"
                v-model="formData.consent_share_information"
                :binary="true"
              />
              <label for="consent_share_information">Consent Share Information</label>
            </div>
          </div>

          <div class="form-field">
            <label for="consent_date" >Consent Date</label>
            <Calendar
              id="consent_date"
              v-model="formData.consent_date"
              
              :class="{ 'p-invalid': errors.consent_date }"
              placeholder="Select consent date"
            />
            <small v-if="errors.consent_date" class="p-error">{{ errors.consent_date }}</small>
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
import { useSurvivorHouseholds } from '../../composables/useSurvivorHouseholds';
import type { CreateSurvivorHouseholdRequest, UpdateSurvivorHouseholdRequest } from '../../types/api-types';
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
const { create, update, fetchOne, loading } = useSurvivorHouseholds();

const isEditMode = computed(() => !!route.params.id);
const survivorhouseholdId = computed(() => route.params.id as string);

const formData = reactive<CreateSurvivorHouseholdRequest>({
  disaster_event_id: null,
  household_number: '',
  head_survivor_id: null,
  household_size: 0,
  damaged_address: '',
  damaged_address_county: '',
  damaged_address_state: '',
  damaged_address_zip: '',
  current_address: '',
  is_displaced: false,
  owns_or_rents: null,
  damage_level: null,
  home_habitable: false,
  water_damage_height: null,
  pre_disaster_annual_income: null,
  current_annual_income: null,
  income_verified: false,
  receives_snap: false,
  receives_tanf: false,
  receives_ssi: false,
  has_homeowners_insurance: false,
  has_flood_insurance: false,
  has_renters_insurance: false,
  insurance_claim_filed: false,
  insurance_settlement_amount: null,
  insurance_claim_status: null,
  personal_property_damaged: false,
  vehicle_damaged: false,
  has_disaster_related_death: false,
  needs_temporary_housing: false,
  needs_home_repair: false,
  has_medical_needs: false,
  has_childcare_needs: false,
  employment_impacted: false,
  consent_share_information: false,
  consent_date: new Date(),
  status: null
});

const errors = reactive<Record<string, string>>({});

const owns_or_rentsOptions = ['own', 'rent', 'living_with_others', 'homeless_before_disaster'];
const damage_levelOptions = ['none', 'minor', 'major', 'destroyed', 'inaccessible'];
const water_damage_heightOptions = ['none', 'under_18_inches', 'over_18_inches', 'unknown'];
const insurance_claim_statusOptions = ['not_filed', 'filed_pending', 'partial_payment', 'fully_paid', 'denied'];
const statusOptions = ['draft', 'submitted', 'in_review', 'determined', 'closed'];

const loadSurvivorHousehold = async () => {
  if (isEditMode.value) {
    const survivorhousehold = await fetchOne(survivorhouseholdId.value);
    Object.assign(formData, survivorhousehold);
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

      const updateData: UpdateSurvivorHouseholdRequest = {};
      Object.keys(formData).forEach(key => {
        if (!SYSTEM_FIELDS.has(key) || USER_EDITABLE_SYSTEM_FIELDS.has(key)) {
          updateData[key as keyof UpdateSurvivorHouseholdRequest] = (formData as any)[key];
        }
      });
      await update(survivorhouseholdId.value, updateData);
    } else {
      await create(formData);
    }
    router.push('/survivorhouseholds');
  } catch (err: any) {
    if (err.response?.data?.errors) {
      Object.assign(errors, err.response.data.errors);
    }
  }
};

onMounted(async () => {
  await loadSurvivorHousehold();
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