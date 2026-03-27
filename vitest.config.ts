import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'packages/**/*.test.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'packages/@cohesive/mcp/**',
      // Temporarily exclude faker-helpers test until @faker-js/faker is installed
      'tests/generation/mock-data/faker-helpers.test.ts'
    ],
    globals: true,
    // Run tests sequentially to avoid conflicts with shared test-app directory
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
  },
});
