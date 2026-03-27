#!/usr/bin/env node
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { MigrationGenerator } from './migration-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getGeneratedDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:migrations <app-name>');
    console.error('Example: npm run generate:migrations emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🗄️  Generating migrations for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);

  const generator = new MigrationGenerator(manifests);
  const files = generator.generateFiles();

  const outputDir = getGeneratedDir(appName, 'api', 'migrations');
  await mkdir(outputDir, { recursive: true });

  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');
    console.log(`✓ Generated: ${outputPath}`);
  }

  console.log(`\nSummary:`);
  console.log(`  ${files.length} files generated`);
}

main().catch(console.error);
