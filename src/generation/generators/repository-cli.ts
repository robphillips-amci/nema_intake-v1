import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { RepositoryGenerator } from './repository-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getGeneratedDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:repositories <app-name>');
    console.error('Example: npm run generate:repositories emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🗂️  Generating repositories for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);

  // Generate repositories
  const generator = new RepositoryGenerator(manifests, appName);
  const output = generator.generate();

  // Write to files
  const outputDir = getGeneratedDir(appName, 'api', 'repositories');
  await mkdir(outputDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = join(outputDir, fileName);
    await writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  console.log(`\n✓ Generated ${Object.keys(output).length} repositories`);
}

main().catch(console.error);
