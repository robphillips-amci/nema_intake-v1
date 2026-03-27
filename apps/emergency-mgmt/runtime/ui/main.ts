import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice';
import Aura from '@primeuix/themes/aura';
import App from './App.vue';
import router from '../../generated/web/router/index.js';

// Import order is critical: base → overrides → icons
// 1. Base design system (FIRST)
import '@cohesive/ui/styles/index.css';

// 2. App overrides (SECOND - overwrites base)
import '../../custom/styles/theme.css';
import '../../custom/styles/components.css';

// 3. PrimeIcons (LAST)
import 'primeicons/primeicons.css';

const app = createApp(App);
app.use(PrimeVue, {
  theme: {
    preset: Aura
  }
});
app.use(ToastService);
app.use(router);
app.mount('#app');
