/// <reference types="vite/client" />

// Vue component type declarations
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// SQL imports with ?raw suffix
declare module '*.sql?raw' {
  const content: string
  export default content
}

// Vite environment variables
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  // Add more env variables as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
