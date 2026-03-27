<template>
  <div class="resume-container">
    <div class="resume-card">
      <div class="card-header">
        <h1>Resume Your Application</h1>
        <p>Enter your information to continue where you left off.</p>
      </div>

      <form class="resume-form" @submit.prevent="handleResume">
        <div class="form-field">
          <label for="phone">Phone Number</label>
          <InputText
            id="phone"
            v-model="phone"
            placeholder="(555) 555-5555"
            :class="{ 'p-invalid': error }"
          />
        </div>

        <div class="form-field">
          <label for="lastName">Last Name</label>
          <InputText
            id="lastName"
            v-model="lastName"
            placeholder="Enter your last name"
            :class="{ 'p-invalid': error }"
          />
        </div>

        <Message v-if="error" severity="error" :closable="false">
          {{ error }}
        </Message>

        <div class="form-actions">
          <Button
            label="Find My Application"
            icon="pi pi-search"
            type="submit"
            :loading="loading"
          />
        </div>
      </form>

      <div class="divider">
        <span>or</span>
      </div>

      <div class="start-new">
        <p>Don't have a saved application?</p>
        <router-link to="/intake" class="start-link">
          Start a New Application
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import Message from 'primevue/message';

const router = useRouter();

const phone = ref('');
const lastName = ref('');
const loading = ref(false);
const error = ref('');

const handleResume = async () => {
  error.value = '';

  if (!phone.value || !lastName.value) {
    error.value = 'Please enter both phone number and last name.';
    return;
  }

  loading.value = true;

  try {
    const response = await fetch('/api/intake/resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone_number: phone.value,
        last_name: lastName.value,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Application not found');
    }

    const data = await response.json();

    // Navigate to intake with resume data
    router.push({
      path: '/intake',
      query: {
        resume: data.application_id,
      },
    });
  } catch (err: any) {
    error.value = err.message || 'Could not find your application. Please check your information and try again.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.resume-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
  padding: 2rem;
}

.resume-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.card-header h1 {
  margin: 0 0 0.5rem 0;
  color: #1e3a5f;
  font-size: 1.5rem;
}

.card-header p {
  margin: 0;
  color: #64748b;
}

.resume-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  font-weight: 500;
  color: #334155;
}

.form-actions {
  margin-top: 0.5rem;
}

.form-actions :deep(.p-button) {
  width: 100%;
}

.divider {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1.5rem 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

.divider span {
  color: #64748b;
  font-size: 0.875rem;
}

.start-new {
  text-align: center;
}

.start-new p {
  margin: 0 0 0.5rem 0;
  color: #64748b;
  font-size: 0.875rem;
}

.start-link {
  color: #1e3a5f;
  font-weight: 600;
  text-decoration: none;
}

.start-link:hover {
  text-decoration: underline;
}
</style>
