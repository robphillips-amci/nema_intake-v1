// ✅ GENERATED ONCE - You own this file
// Customize as needed

import { createApp } from './server.js';
import { runMigrations } from './migrate.js';
import { eligibilityRouter } from '../custom/routes/eligibility.js';

async function main() {
  if (process.env.RUN_MIGRATIONS !== 'false') {
    await runMigrations();
  }

  // Create the app and add custom routes
  const app = createApp();

  // Add custom eligibility routes
  app.use('/api', eligibilityRouter);

  // Start the server
  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`✓ Server listening on port ${port}`);
    console.log(`✓ Custom eligibility routes enabled`);
  });
}

main().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
