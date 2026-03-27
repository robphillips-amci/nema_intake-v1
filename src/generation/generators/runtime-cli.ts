import { writeFile, mkdir, access } from 'fs/promises';
import { join } from 'path';
import { RuntimeGenerator } from './runtime-generator.js';
import type { EntityManifest } from '../../core/schema/manifest.js';
import { getRuntimeDir, loadAppManifests } from './utils/paths.js';

async function main() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('Usage: npm run generate:runtime <app-name>');
    console.error('Example: npm run generate:runtime emergency-mgmt');
    process.exit(1);
  }

  console.log(`\n⚙️  Generating runtime files for: ${appName}\n`);
  const manifests = await loadAppManifests(appName) as EntityManifest[];
  console.log(`📋 Loaded ${manifests.length} manifests`);
  const generator = new RuntimeGenerator(manifests, appName);
  const output = generator.generate();

  const runtimeDir = getRuntimeDir(appName);
  await mkdir(runtimeDir, { recursive: true });

  for (const [fileName, content] of Object.entries(output)) {
    const filePath = join(runtimeDir, fileName);

    // Check if file exists and is "generated once" type
    const generatedOnce = content.includes('✅ GENERATED ONCE');
    const exists = await access(filePath).then(() => true).catch(() => false);

    if (generatedOnce && exists) {
      console.log(`⊘ Skipping ${fileName} (developer-owned file)`);
      continue;
    }

    await writeFile(filePath, content, 'utf-8');
    console.log(`✓ Generated ${fileName}`);
  }

  console.log(`\n✓ Runtime generation complete`);
}

main().catch(console.error);
