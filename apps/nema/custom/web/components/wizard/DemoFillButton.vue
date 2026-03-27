<template>
  <div class="demo-fill-container">
    <Button
      type="button"
      icon="pi pi-sparkles"
      :severity="hasProfile ? 'success' : 'help'"
      rounded
      outlined
      v-tooltip.left="tooltipText"
      @click="handleClick"
      class="demo-fill-button"
    />
    <Menu ref="menu" :model="menuItems" :popup="true" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import Button from 'primevue/button';
import Menu from 'primevue/menu';
import {
  demoProfiles,
  getDemoDataForStep,
  getSelectedProfileIndex,
  setSelectedProfileIndex,
  hasSelectedProfile,
} from '../../composables/useDemoData';

const props = defineProps<{
  step: string;
}>();

const emit = defineEmits<{
  (e: 'fill', data: Record<string, any>): void;
}>();

const menu = ref();

const hasProfile = computed(() => hasSelectedProfile());

const currentProfileName = computed(() => {
  const index = getSelectedProfileIndex();
  if (index !== null && demoProfiles[index]) {
    return demoProfiles[index].name;
  }
  return null;
});

const tooltipText = computed(() => {
  if (hasProfile.value && props.step !== 'contact') {
    return `Fill with "${currentProfileName.value}"`;
  }
  return 'Choose demo profile';
});

const handleClick = (event: Event) => {
  // If we already have a profile selected and we're not on the first step,
  // just auto-fill without showing the menu
  if (hasProfile.value && props.step !== 'contact') {
    const index = getSelectedProfileIndex()!;
    const data = getDemoDataForStep(props.step, index);
    emit('fill', data);
  } else {
    // Show menu to pick a profile
    menu.value.toggle(event);
  }
};

const menuItems = computed(() => [
  {
    label: 'Demo Profiles',
    items: demoProfiles.map((profile, index) => ({
      label: profile.name,
      icon: getSelectedProfileIndex() === index ? 'pi pi-check' : (index === 0 ? 'pi pi-star-fill' : 'pi pi-user'),
      command: () => {
        setSelectedProfileIndex(index);
        const data = getDemoDataForStep(props.step, index);
        emit('fill', data);
      },
    })),
  },
]);
</script>

<style scoped>
.demo-fill-container {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 10;
}

.demo-fill-button {
  opacity: 0.7;
  transition: opacity 0.2s;
}

.demo-fill-button:hover {
  opacity: 1;
}
</style>
