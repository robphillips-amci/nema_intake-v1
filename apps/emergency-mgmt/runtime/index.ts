// ✅ GENERATED ONCE - You own this file
// Customize as needed

import { startServer } from './server.js';
import { runMigrations } from './migrate.js';

async function main() {
  if (process.env.RUN_MIGRATIONS !== 'false') {
    await runMigrations();
  }

  startServer();
}

main().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
