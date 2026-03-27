#!/usr/bin/env node
import { AppOrchestrator } from '../src/core/orchestrator/AppOrchestrator.js';

async function main() {
  const args = process.argv.slice(2);
  const appName = args[0];
  const withTests = args.includes('--with-tests');
  const withIntegration = args.includes('--with-integration');
  const dryRun = args.includes('--dry-run');

  if (!appName) {
    console.error('❌ Error: App name required');
    console.error('Usage: npm run generate:app <app-name> [--with-tests] [--with-integration]');
    console.error('');
    console.error('Examples:');
    console.error('  npm run generate:app emergency-mgmt');
    console.error('  npm run generate:app emergency-mgmt --with-tests');
    console.error('  npm run generate:app emergency-mgmt --with-tests --with-integration');
    process.exit(1);
  }

  // Dry run mode for testing
  if (dryRun) {
    console.log(JSON.stringify({
      appName,
      withTests,
      withIntegration,
    }, null, 2));
    return;
  }

  const orchestrator = new AppOrchestrator();
  const result = await orchestrator.run({ appName, withTests, withIntegration });

  if (!result.success) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
