import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice';
import Tooltip from 'primevue/tooltip';
import Aura from '@primeuix/themes/aura';
import App from './App.vue';
import router from '../../generated/web/router/index.js';
import { intakeRoutes } from '../../custom/web/router/intake-routes.js';

// Import order is critical: base → overrides → icons
// 1. Base design system (FIRST)
import '@cohesive/ui/styles/index.css';

// 2. App overrides (SECOND - overwrites base)
import '../../custom/styles/theme.css';
import '../../custom/styles/components.css';

// 3. PrimeIcons (LAST)
import 'primeicons/primeicons.css';

// Add custom intake routes (public-facing, no auth)
intakeRoutes.forEach(route => {
  router.addRoute(route);
});

const app = createApp(App);
app.use(PrimeVue, {
  theme: {
    preset: Aura
  }
});
app.use(ToastService);
app.directive('tooltip', Tooltip);
app.use(router);
app.mount('#app');
