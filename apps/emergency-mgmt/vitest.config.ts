import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import vue from '@vitejs/plugin-vue';

config({ path: './generated/tests-shared/.env' });

export default defineConfig({
  plugins: [vue()],
  resolve: {
    extensions: ['.ts', '.js', '.vue', '.json']
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    globalSetup: './generated/tests-shared/global-setup.ts',

    include: [
      'generated/api/tests/**/*.test.ts',
      'generated/web/tests/**/*.test.ts',
      'custom/tests/**/*.test.ts'
    ],

    exclude: [
      'node_modules/**',
      'dist/**'
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'generated/api/**/*.ts',
        'generated/web/**/*.ts',
        'custom/**/*.ts'
      ],
      exclude: [
        '**/*.test.ts',
        '**/*.integration.test.ts',
        'generated/tests-shared/**',
        'generated/api/migrations/**'
      ]
    },

    pool: 'forks',
    isolate: false,
    maxForks: 1,
    minForks: 1,
    sequence: {
      hooks: 'stack'
    }
  }
});
