import { writeFile, mkdir, access } from 'fs/promises';
import { join } from 'path';
import { HooksGenerator } from './hooks-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getCustomDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:hooks <app-name>');
    console.error('Example: npm run generate:hooks emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n🪝 Generating hooks for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);

  const generator = new HooksGenerator(manifests);
  const output = generator.generate();

  const hooksDir = getCustomDir(appName, 'hooks');
  await mkdir(hooksDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = join(hooksDir, fileName);

    // Only create if doesn't exist (developer-owned files)
    const exists = await access(filePath).then(() => true).catch(() => false);

    if (exists) {
      console.log(`⊘ Skipping ${fileName} (developer-owned file exists)`);
      continue;
    }

    await writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  console.log(`\n✓ Hooks generation complete`);
}

main().catch(console.error);
