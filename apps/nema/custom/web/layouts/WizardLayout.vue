<template>
  <div class="wizard-layout">
    <header class="wizard-header">
      <div class="wizard-logo">
        <span class="logo-icon">🏛️</span>
        <span class="logo-text">NEMA Disaster Assistance</span>
      </div>
      <div class="wizard-help">
        <span class="help-text">Need help? Call</span>
        <a href="tel:1-800-555-NEMA" class="help-phone">1-800-555-NEMA</a>
      </div>
    </header>

    <div class="wizard-progress">
      <div class="progress-container">
        <div
          v-for="(step, index) in steps"
          :key="step.id"
          class="progress-step"
          :class="{
            'active': currentStep === index,
            'completed': completedSteps.includes(step.id),
            'clickable': completedSteps.includes(step.id) || currentStep === index
          }"
          @click="goToStep(index)"
        >
          <div class="step-indicator">
            <span v-if="completedSteps.includes(step.id)" class="pi pi-check"></span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <span class="step-label">{{ step.label }}</span>
        </div>
        <div class="progress-line">
          <div
            class="progress-fill"
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
      </div>
    </div>

    <main class="wizard-content">
      <slot></slot>
    </main>

    <footer class="wizard-footer">
      <p class="footer-text">
        Your information is protected and will only be used to determine program eligibility.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Step {
  id: string;
  label: string;
}

const props = defineProps<{
  steps: Step[];
  currentStep: number;
  completedSteps: string[];
}>();

const emit = defineEmits<{
  (e: 'step-click', index: number): void;
}>();

const progressPercent = computed(() => {
  if (props.steps.length <= 1) return 0;
  return (props.currentStep / (props.steps.length - 1)) * 100;
});

const goToStep = (index: number) => {
  const step = props.steps[index];
  if (props.completedSteps.includes(step.id) || props.currentStep === index) {
    emit('step-click', index);
  }
};
</script>

<style scoped>
.wizard-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.wizard-header {
  background: #1e3a5f;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.wizard-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  font-size: 1.75rem;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 600;
}

.wizard-help {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.help-text {
  font-size: 0.875rem;
  opacity: 0.9;
}

.help-phone {
  color: white;
  font-weight: 600;
  text-decoration: none;
}

.help-phone:hover {
  text-decoration: underline;
}

.wizard-progress {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e2e8f0;
}

.progress-container {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  position: relative;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  z-index: 1;
  cursor: default;
}

.progress-step.clickable {
  cursor: pointer;
}

.step-indicator {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.progress-step.active .step-indicator {
  background: #1e3a5f;
  color: white;
}

.progress-step.completed .step-indicator {
  background: #10b981;
  color: white;
}

.step-label {
  font-size: 0.75rem;
  color: #64748b;
  text-align: center;
  max-width: 80px;
}

.progress-step.active .step-label {
  color: #1e3a5f;
  font-weight: 600;
}

.progress-step.completed .step-label {
  color: #10b981;
}

.progress-line {
  position: absolute;
  top: 18px;
  left: 36px;
  right: 36px;
  height: 4px;
  background: #e2e8f0;
  z-index: 0;
}

.progress-fill {
  height: 100%;
  background: #10b981;
  transition: width 0.3s ease;
}

.wizard-content {
  flex: 1;
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
}

.wizard-footer {
  background: white;
  padding: 1rem 2rem;
  border-top: 1px solid #e2e8f0;
  text-align: center;
}

.footer-text {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

@media (max-width: 768px) {
  .wizard-header {
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
  }

  .wizard-progress {
    padding: 1rem;
    overflow-x: auto;
  }

  .step-label {
    display: none;
  }

  .wizard-content {
    padding: 1rem;
  }
}
</style>
