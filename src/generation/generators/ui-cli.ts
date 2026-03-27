#!/usr/bin/env node
// src/generators/ui-cli.ts
import { UIGenerator } from './ui-generator.js';
import { readdir, readFile } from 'fs/promises';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getManifestsDir } from './utils/paths.js';

async function loadManifests(appName: string): Promise<EntityManifest[]> {
  const manifestDir = getManifestsDir(appName);
  const { stat } = await import('fs/promises');

  // Check if app-specific manifest directory exists
  try {
    const stats = await stat(manifestDir);
    if (!stats.isDirectory()) {
      throw new Error(`Manifest directory not found: ${manifestDir}`);
    }
  } catch (err) {
    throw new Error(`No manifests found for app '${appName}'. Expected directory: ${manifestDir}`);
  }

  const manifests: EntityManifest[] = [];
  const files = await readdir(manifestDir);

  for (const file of files) {
    if (file.endsWith('.json')) {
      const filePath = join(manifestDir, file);
      const content = await readFile(filePath, 'utf-8');
      manifests.push(JSON.parse(content));
    }
  }

  return manifests;
}

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:ui <app-name>');
    console.error('Example: npm run generate:ui emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🎨 Generating UI for app: ${appName}\n`);

  try {
    // Load manifests
    const manifests = await loadManifests(appName);
    console.log(`📋 Loaded ${manifests.length} manifests`);

    // Generate files
    const generator = new UIGenerator(manifests);
    const files = generator.generateFiles();
    console.log(`📦 Generated ${files.length} files`);

    // Write files
    const { getGeneratedDir } = await import('./utils/paths.js');
    const outputDir = getGeneratedDir(appName, 'web');

    for (const file of files) {
      const filePath = join(outputDir, file.filename);
      const fileDir = join(filePath, '..');

      await mkdir(fileDir, { recursive: true });
      await writeFile(filePath, file.content, 'utf-8');
      console.log(`  ✓ ${file.filename}`);
    }

    console.log(`\n✅ UI generation complete!`);
    console.log(`\nFiles written to: ${outputDir}`);
    console.log(`\nNext steps:`);
    console.log(`  cd apps/${appName}`);
    console.log(`  npm install`);
    console.log(`  npm run dev`);
  } catch (error) {
    console.error('\n❌ Error generating UI:', error);
    process.exit(1);
  }
}

main().catch(console.error);
