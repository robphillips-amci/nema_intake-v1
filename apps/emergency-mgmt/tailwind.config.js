import baseConfig from '@cohesive/ui/tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  ...baseConfig,
  content: [
    './generated/web/**/*.{vue,js,ts}',
    './generated/runtime/ui/**/*.{vue,js,ts}',
    './custom/**/*.{vue,js,ts}'
  ],
  theme: {
    extend: {
      ...baseConfig.theme.extend,
      // App-specific theme extensions go here
    }
  },
  plugins: [
    require('tailwindcss-primeui')
  ]
};
