import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './generated/web'),
      '@cohesive/ui': path.resolve(__dirname, '../../packages/@cohesive/ui'),
      '@cohesive/mcp/vue': path.resolve(__dirname, '../../packages/@cohesive/mcp/dist/vue/index.js'),
      '@cohesive/mcp': path.resolve(__dirname, '../../packages/@cohesive/mcp/dist/index.js'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist/web',
    emptyOutDir: true,
  },
});
