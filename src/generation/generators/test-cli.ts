#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { TestGenerator } from './test-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getManifestsDir, getAppsDir } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:tests <app-name>');
    console.error('Example: npm run generate:tests emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🧪 Generating tests for ${appName}...\n`);

  // Load all entity manifests
  const manifestsDir = getManifestsDir(appName);
  let manifestFiles: string[];

  try {
    manifestFiles = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
  } catch (error) {
    console.error(`❌ Error: Could not find manifests directory at ${manifestsDir}`);
    console.error('   Make sure you have created entity manifests for this app.');
    process.exit(1);
  }

  if (manifestFiles.length === 0) {
    console.error(`❌ Error: No manifest files found in ${manifestsDir}`);
    process.exit(1);
  }

  const manifests: EntityManifest[] = manifestFiles.map(file => {
    const content = readFileSync(join(manifestsDir, file), 'utf-8');
    return JSON.parse(content);
  });

  console.log(`📋 Found ${manifests.length} entities: ${manifests.map(m => m.entity).join(', ')}\n`);

  // Initialize test generator
  const generator = new TestGenerator(manifests, appName);
  const files = generator.generateFiles();

  // Create test directory structure for co-located tests
  const appsDir = getAppsDir(appName);
  const testBaseDir = join(appsDir, 'generated');

  // Write all test files
  let unitApiTestCount = 0;
  let unitUiTestCount = 0;
  let integrationApiTestCount = 0;
  let integrationRepoTestCount = 0;
  let factoryCount = 0;
  let setupFileCount = 0;

  for (const file of files) {
    const filePath = join(testBaseDir, file.filename);
    // Create directory if it doesn't exist (for nested structures)
    const fileDir = join(filePath, '..');
    mkdirSync(fileDir, { recursive: true });

    writeFileSync(filePath, file.content);

    // Count file types (co-located paths)
    if (file.filename.startsWith('api/tests/unit/')) {
      unitApiTestCount++;
      console.log(`  ✅ Generated unit API test: ${file.filename}`);
    } else if (file.filename.startsWith('web/tests/unit/')) {
      unitUiTestCount++;
      console.log(`  ✅ Generated unit UI test: ${file.filename}`);
    } else if (file.filename.startsWith('api/tests/integration/') && !file.filename.includes('Repository')) {
      integrationApiTestCount++;
      console.log(`  ✅ Generated integration API test: ${file.filename}`);
    } else if (file.filename.startsWith('api/tests/integration/') && file.filename.includes('Repository')) {
      integrationRepoTestCount++;
      console.log(`  ✅ Generated integration repository test: ${file.filename}`);
    } else if (file.filename.startsWith('tests-shared/factories/')) {
      factoryCount++;
      console.log(`  ✅ Generated factory: ${file.filename}`);
    } else {
      setupFileCount++;
      console.log(`  ✅ Generated setup file: ${file.filename}`);
    }
  }

  console.log(`\n✨ Test generation complete!`);
  console.log(`\n📊 Summary:`);
  console.log(`   Unit tests (no database):`);
  console.log(`     - API tests: ${unitApiTestCount}`);
  console.log(`     - UI tests: ${unitUiTestCount}`);
  console.log(`   Integration tests (require database):`);
  console.log(`     - API tests: ${integrationApiTestCount}`);
  console.log(`     - Repository tests: ${integrationRepoTestCount}`);
  console.log(`   Shared resources:`);
  console.log(`     - Test factories: ${factoryCount}`);
  console.log(`     - Setup files: ${setupFileCount}`);
  console.log(`   Total files: ${files.length}`);

  console.log(`\n📁 Tests generated in: apps/${appName}/generated/`);
  console.log(`   - API tests: generated/api/tests/`);
  console.log(`   - Web tests: generated/web/tests/`);
  console.log(`   - Shared: generated/tests-shared/`);
  console.log(`\n🚀 Next steps:`);
  console.log(`   1. Install test dependencies:`);
  console.log(`      cd apps/${appName} && npm install`);
  console.log(`   2. Run all tests:`);
  console.log(`      npm test`);
  console.log(`   3. Run domain-specific tests:`);
  console.log(`      npm run test:api    # API tests only`);
  console.log(`      npm run test:ui     # UI tests only`);
  console.log(`   4. Run with coverage:`);
  console.log(`      npm run test:coverage`);
  console.log();
}

main().catch(error => {
  console.error('❌ Error generating tests:', error.message);
  process.exit(1);
});
