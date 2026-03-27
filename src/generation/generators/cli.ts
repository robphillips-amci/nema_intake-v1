#!/usr/bin/env node
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { OpenAPIGenerator } from './openapi-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { stringify } from 'yaml';
import { getGeneratedDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:openapi <app-name>');
    console.error('Example: npm run generate:openapi emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n📦 Generating OpenAPI specs for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);

  const generator = new OpenAPIGenerator(manifests);
  const files = generator.generateFiles();

  const outputDir = getGeneratedDir(appName, 'api', 'openapi');
  await mkdir(outputDir, { recursive: true });

  let totalPaths = 0;
  for (const file of files) {
    const outputPath = join(outputDir, file.filename);
    await writeFile(outputPath, file.content, 'utf-8');

    // Count paths in the YAML (approximate)
    const pathCount = (file.content.match(/^\s+\//gm) || []).length;
    totalPaths += pathCount;

    console.log(`✓ Generated: ${outputPath}`);
  }

  console.log(`\nSummary:`);
  console.log(`  ${files.length} files generated`);
  console.log(`  ${totalPaths} total paths`);
}

main().catch(console.error);
