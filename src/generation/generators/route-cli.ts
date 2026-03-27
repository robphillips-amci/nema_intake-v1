#!/usr/bin/env node
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { RouteGenerator } from './route-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getGeneratedDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:routes <app-name>');
    console.error('Example: npm run generate:routes emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🛣️  Generating routes for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);

  const generator = new RouteGenerator(manifests);
  const files = generator.generateFiles();

  const outputDir = getGeneratedDir(appName, 'api', 'routes');
  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`✓ Generated: ${outputPath}`);
  }

  // Count routes by type
  const crudCount = manifests.length * 5;
  const lifecycleCount = manifests.filter(m => m.lifecycle).reduce((sum, m) =>
    sum + (m.lifecycle?.transitions.length || 0), 0);
  const capabilityCount = manifests.reduce((sum, m) => {
    let count = 0;
    for (const cap of m.capabilities) {
      if (cap.capability === 'audit') count += 1;
      if (cap.capability === 'assignment') count += 2;
      if (cap.capability === 'escalation') count += 2;
      if (cap.capability === 'approval') count += 2;
      if (cap.capability === 'sla') count += 1;
    }
    return sum + count;
  }, 0);

  console.log(`\nSummary:`);
  console.log(`  ${files.length} files generated`);
  console.log(`  ${crudCount} CRUD routes`);
  console.log(`  ${lifecycleCount} lifecycle routes`);
  console.log(`  ${capabilityCount} capability routes`);
  console.log(`  ${crudCount + lifecycleCount + capabilityCount} total routes`);
}

main().catch(console.error);
