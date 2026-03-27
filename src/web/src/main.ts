import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import App from './App.vue'
import router from './router'

// Design system (MUST be first)
import '@cohesive/ui/styles/index.css'

// Governance-specific styles
import './styles/governance.css'

// PrimeVue icons
import 'primeicons/primeicons.css'

const app = createApp(App)

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: false // Force light mode
    }
  }
})

app.use(router)

app.mount('#app')
