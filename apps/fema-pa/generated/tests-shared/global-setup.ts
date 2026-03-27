import { setupTestDatabase, teardownTestDatabase } from './helpers/database';

export async function setup() {
  console.log('Running global test setup...');

  // Only setup database for integration tests
  // Unit tests should not require database connections
  const isIntegrationTest = process.env.VITEST_INTEGRATION === 'true' ||
                            process.argv.some(arg => arg.includes('integration.test'));

  if (isIntegrationTest) {
    console.log('Setting up test database for integration tests...');
    await setupTestDatabase();
  } else {
    console.log('Skipping database setup for unit tests');
  }
}

export async function teardown() {
  console.log('Running global test teardown...');

  // Only teardown if we setup
  const isIntegrationTest = process.env.VITEST_INTEGRATION === 'true' ||
                            process.argv.some(arg => arg.includes('integration.test'));

  if (isIntegrationTest) {
    await teardownTestDatabase();
  }
}
