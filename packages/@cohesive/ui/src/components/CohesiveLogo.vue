<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  class: '',
});

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 48,
  lg: 64,
  xl: 128,
};

const pixelSize = computed(() => {
  return typeof props.size === 'number' ? props.size : sizeMap[props.size];
});
</script>

<template>
  <svg
    :width="pixelSize"
    :height="pixelSize"
    viewBox="0 0 128 128"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    :class="['cohesive-logo', props.class]"
    aria-label="Cohesive Platform Logo"
  >
    <g clip-path="url(#clip_cohesive_logo)">
      <mask
        id="mask_cohesive_logo"
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="128"
        height="128"
        style="mask-type: luminance"
      >
        <path d="M128 0H0V128H128V0Z" fill="black"></path>
        <path
          d="M64 128C99.3462 128 128 99.3462 128 64C128 28.6538 99.3462 0 64 0C28.6538 0 0 28.6538 0 64C0 99.3462 28.6538 128 64 128Z"
          fill="white"
        ></path>
        <path
          d="M64 96C81.6731 96 96 81.6731 96 64C96 46.3269 81.6731 32 64 32C46.3269 32 32 46.3269 32 64C32 81.6731 46.3269 96 64 96Z"
          fill="black"
        ></path>
      </mask>
      <g mask="url(#mask_cohesive_logo)">
        <circle cx="64" cy="64" r="64" fill="white"></circle>
        <path
          opacity="0.6"
          d="M37.5628 114.13C64.4732 114.13 86.2884 92.323 86.2884 65.4222C86.2884 38.5214 64.4732 16.714 37.5628 16.714C10.6524 16.714 -11.1628 38.5214 -11.1628 65.4222C-11.1628 92.323 10.6524 114.13 37.5628 114.13Z"
          fill="#4169E1"
        ></path>
        <path
          opacity="0.6"
          d="M64.3412 150.101C91.2516 150.101 113.067 128.294 113.067 101.393C113.067 74.4921 91.2516 52.6847 64.3412 52.6847C37.4308 52.6847 15.6156 74.4921 15.6156 101.393C15.6156 128.294 37.4308 150.101 64.3412 150.101Z"
          fill="#ADFF2F"
        ></path>
        <path
          opacity="0.6"
          d="M91.1197 114.13C118.03 114.13 139.845 92.323 139.845 65.4222C139.845 38.5214 118.03 16.714 91.1197 16.714C64.2093 16.714 42.3941 38.5214 42.3941 65.4222C42.3941 92.323 64.2093 114.13 91.1197 114.13Z"
          fill="#FFA500"
        ></path>
        <path
          opacity="0.6"
          d="M83.2764 88.6953C110.187 88.6953 132.002 66.8879 132.002 39.9871C132.002 13.0864 110.187 -8.72104 83.2764 -8.72104C56.366 -8.72104 34.5508 13.0864 34.5508 39.9871C34.5508 66.8879 56.366 88.6953 83.2764 88.6953Z"
          fill="#FF6B00"
        ></path>
        <path
          opacity="0.6"
          d="M45.406 88.6953C72.3164 88.6953 94.1316 66.8879 94.1316 39.9871C94.1316 13.0864 72.3164 -8.72104 45.406 -8.72104C18.4956 -8.72104 -3.31956 13.0864 -3.31956 39.9871C-3.31956 66.8879 18.4956 88.6953 45.406 88.6953Z"
          fill="#9932CC"
        ></path>
        <path
          opacity="0.6"
          d="M64.3412 78.1598C91.2516 78.1598 113.067 56.3524 113.067 29.4516C113.067 2.55083 91.2516 -19.2566 64.3412 -19.2566C37.4308 -19.2566 15.6156 2.55083 15.6156 29.4516C15.6156 56.3524 37.4308 78.1598 64.3412 78.1598Z"
          fill="#FF397D"
        ></path>
        <path
          opacity="0.6"
          d="M83.2764 139.565C110.187 139.565 132.002 117.758 132.002 90.8573C132.002 63.9565 110.187 42.1491 83.2764 42.1491C56.366 42.1491 34.5508 63.9565 34.5508 90.8573C34.5508 117.758 56.366 139.565 83.2764 139.565Z"
          fill="#FFD700"
        ></path>
        <path
          opacity="0.6"
          d="M45.406 139.565C72.3164 139.565 94.1316 117.758 94.1316 90.8573C94.1316 63.9565 72.3164 42.1491 45.406 42.1491C18.4956 42.1491 -3.31956 63.9565 -3.31956 90.8573C-3.31956 117.758 18.4956 139.565 45.406 139.565Z"
          fill="#00CED1"
        ></path>
      </g>
    </g>
    <defs>
      <clipPath id="clip_cohesive_logo">
        <rect width="128" height="128" fill="white"></rect>
      </clipPath>
    </defs>
  </svg>
</template>

<style scoped>
.cohesive-logo {
  display: inline-block;
  vertical-align: middle;
}
</style>
