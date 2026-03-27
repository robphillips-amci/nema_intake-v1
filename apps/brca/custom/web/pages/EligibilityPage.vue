<!-- Eligibility Page - Main page for eligibility workflow -->
<template>
  <div class="eligibility-page">
    <div class="page-header">
      <h1>Program Eligibility</h1>
      <p class="page-description">
        Check household and individual eligibility for BRCA assistance programs.
        Select a household, optionally select family members, and run an eligibility check
        to see which programs the household and its members qualify for.
      </p>
    </div>

    <EligibilityChecker />
  </div>
</template>

<script setup lang="ts">
import { EligibilityChecker } from '../components/eligibility';
</script>

<style scoped>
.eligibility-page {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  margin: 0 0 0.5rem 0;
}

.page-description {
  color: var(--text-color-secondary);
  margin: 0;
  max-width: 800px;
}
</style>
