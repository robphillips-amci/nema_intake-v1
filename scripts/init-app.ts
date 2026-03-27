import { mkdir, copyFile, readFile, writeFile, access } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, readdirSync } from 'fs';
import { execSync } from 'child_process';
import { BootstrapGenerator } from '../src/generation/generators/bootstrap/BootstrapGenerator.js';
import type { EntityManifest } from '../src/types/manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Add @cohesive/mcp dependency to app package.json
 */
async function addMCPDependency(appName: string): Promise<void> {
  const packageJsonPath = join('apps', appName, 'package.json');
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf-8'));

  packageJson.dependencies = {
    ...packageJson.dependencies,
    '@cohesive/mcp': 'workspace:*'
  };

  await writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
  console.log('  ✓ Added @cohesive/mcp dependency');
}

/**
 * Update server.ts to initialize MCP integration
 */
async function updateServerFile(appName: string): Promise<void> {
  const serverPath = join('apps', appName, 'runtime', 'server.ts');
  let content = await readFile(serverPath, 'utf-8');

  // Add import at top (after existing imports)
  const importStatement = `import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';\nimport path from 'path';\n`;

  // Insert after first import block
  const firstImportEnd = content.indexOf('\n\n');
  if (firstImportEnd !== -1) {
    content = content.slice(0, firstImportEnd + 1) + importStatement + content.slice(firstImportEnd + 1);
  } else {
    content = importStatement + content;
  }

  // Add MCP initialization (before returning app)
  const mcpInit = `
  // Initialize MCP integration (conversational AI)
  await initializeMCP(app, {
    openapiDir: path.join(__dirname, '../generated/api/openapi'),
    baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
    userContext: () => ({
      userId: 'prototype-user-123',
      tenantId: 'tenant-1'
    })
  });

  // Register chat endpoint
  app.use('/api/chat', createChatEndpoint());

`;

  // Find "return app;" and insert before it
  const returnIndex = content.indexOf('return app;');
  if (returnIndex !== -1) {
    content = content.slice(0, returnIndex) + mcpInit + '  ' + content.slice(returnIndex);
  }

  await writeFile(serverPath, content);
  console.log('  ✓ Updated server.ts with MCP integration');
}

/**
 * Update MainLayout.vue to include ChatWidget
 */
async function updateMainLayout(appName: string): Promise<void> {
  const layoutPath = join('apps', appName, 'generated', 'web', 'layouts', 'MainLayout.vue');

  // Check if file exists
  try {
    await access(layoutPath);
  } catch {
    console.log('  ⚠ MainLayout.vue not found (run generate:ui first), skipping ChatWidget integration');
    console.log('    You can manually add <ChatWidget /> to your layout after running generate:ui');
    return;
  }

  let content = await readFile(layoutPath, 'utf-8');

  // Add import in <script setup>
  const importStatement = `import { ChatWidget } from '@cohesive/mcp/vue';\n`;

  const scriptSetupMatch = content.match(/<script setup( lang="ts")?>/);
  if (scriptSetupMatch) {
    const insertPos = scriptSetupMatch.index! + scriptSetupMatch[0].length;
    content = content.slice(0, insertPos) + '\n' + importStatement + content.slice(insertPos);
  }

  // Add component before closing </template>
  content = content.replace(
    /<\/template>/,
    '  <ChatWidget />\n</template>'
  );

  await writeFile(layoutPath, content);
  console.log('  ✓ Updated MainLayout.vue with ChatWidget');
}

async function initApp() {
  const appName = process.argv[2];

  if (!appName) {
    console.error('❌ Error: App name required');
    console.error('Usage: npm run init-app <app-name>');
    process.exit(1);
  }

  const appDir = join(process.cwd(), 'apps', appName);

  // Phase 1: Pre-flight checks
  if (existsSync(appDir)) {
    console.error(`❌ Error: App already exists at ${appDir}`);
    console.error('Delete the directory first or use generate:* commands to update.');
    process.exit(1);
  }

  console.log(`\n🚀 Initializing app: ${appName}\n`);

  // Phase 2: Copy static templates
  console.log('📁 Copying templates...');
  await copyTemplates(appName, appDir);

  // Phase 3: Create custom styles
  console.log('🎨 Creating custom styles...');
  await createCustomStyles(appName, appDir);

  // Phase 4: Generate smart bootstrap
  console.log('🔧 Generating runtime files...');
  await generateRuntime(appName, appDir);

  // Phase 5: Integrate MCP (conversational AI)
  const noMcp = process.argv.includes('--no-mcp');
  if (!noMcp) {
    console.log('🤖 Integrating MCP (conversational AI)...');
    await addMCPDependency(appName);
    await updateServerFile(appName);
    await updateMainLayout(appName); // Will gracefully skip if UI not generated yet
  } else {
    console.log('⏭️  Skipping MCP integration (--no-mcp flag)');
  }

  // Phase 6: Install dependencies
  const noInstall = process.argv.includes('--no-install');
  if (!noInstall) {
    console.log('📦 Installing dependencies...');
    try {
      execSync('npm install', { cwd: appDir, stdio: 'inherit' });
    } catch (err) {
      console.log('  ⚠️  npm install failed (this is expected in test environments)');
      console.log('     Dependencies will be installed from workspace root');
    }
  } else {
    console.log('⏭️  Skipping dependency installation (--no-install flag)');
  }

  console.log(`\n✅ App initialized: apps/${appName}\n`);
  console.log('Next steps:');
  console.log(`  1. cd apps/${appName}`);
  console.log(`  2. npm run generate:routes ${appName}`);
  console.log(`  3. npm run generate:ui ${appName}`);
  console.log('  4. npm run migrate');
  console.log('  5. npm run dev\n');

  if (!noMcp) {
    console.log('💬 Conversational AI enabled:');
    console.log('   • Chat endpoint: http://localhost:3000/api/chat');
    console.log('   • ChatWidget will be added to MainLayout after generate:ui\n');
  }
}

async function copyTemplates(appName: string, appDir: string) {
  const templatesDir = join(__dirname, '../src/generation/templates/app-bootstrap');

  // Create app directory structure
  await mkdir(appDir, { recursive: true });
  await mkdir(join(appDir, 'runtime'), { recursive: true });
  await mkdir(join(appDir, 'custom/hooks'), { recursive: true });
  await mkdir(join(appDir, 'custom/styles'), { recursive: true });
  await mkdir(join(appDir, 'generated/api'), { recursive: true });
  await mkdir(join(appDir, 'generated/web'), { recursive: true });

  // Copy static files
  const staticFiles = [
    'index.html',
    '.env.example',
    'tsconfig.api.json',
    'tsconfig.ui.json',
  ];

  for (const file of staticFiles) {
    await copyFile(
      join(templatesDir, file),
      join(appDir, file)
    );
  }

  // Copy and replace placeholders in templates
  const templateFiles = [
    'package.json.template',
    'vite.config.ts.template',
    'vitest.config.ts.template',
    'docker-compose.yml',
  ];

  for (const file of templateFiles) {
    const content = await readFile(join(templatesDir, file), 'utf-8');
    const replaced = content.replace(/\{\{APP_NAME\}\}/g, appName);
    const outputFile = file.replace('.template', '');
    await writeFile(join(appDir, outputFile), replaced);
  }

  // Copy type declaration files (no template substitution needed)
  const typeDeclarationFiles = ['vite-env.d.ts'];
  for (const file of typeDeclarationFiles) {
    const content = await readFile(join(templatesDir, file), 'utf-8');
    await writeFile(join(appDir, file), content);
  }
}

async function createCustomStyles(appName: string, appDir: string) {
  const customStylesDir = join(appDir, 'custom', 'styles');

  // Create theme.css with placeholder design token overrides
  const themeCss = `/* ==========================================
   ${appName} - Theme Overrides
   ========================================== */

:root {
  /* Override design tokens here */
  /* Example: --bg-primary: #f0f0f0; */
}
`;
  await writeFile(join(customStylesDir, 'theme.css'), themeCss);

  // Create components.css with placeholder component styles
  const componentsCss = `/* ==========================================
   ${appName} - Component Overrides
   ========================================== */

/* Add app-specific component styles here */
`;
  await writeFile(join(customStylesDir, 'components.css'), componentsCss);

  // Create Tailwind config extending base
  const tailwindConfig = `import baseConfig from '@cohesive/ui/tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  ...baseConfig,
  content: [
    './generated/web/**/*.{vue,js,ts}',
    './generated/runtime/ui/**/*.{vue,js,ts}',
    './custom/**/*.{vue,js,ts}'
  ],
  theme: {
    extend: {
      ...baseConfig.theme.extend,
      // App-specific theme extensions go here
    }
  },
  plugins: [
    require('tailwindcss-primeui')
  ]
};
`;
  await writeFile(join(appDir, 'tailwind.config.js'), tailwindConfig);
}

async function generateRuntime(appName: string, appDir: string) {
  // Load manifests for this app
  const manifestsDir = join(process.cwd(), 'manifests', appName);
  const manifests: EntityManifest[] = [];

  if (existsSync(manifestsDir)) {
    const files = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const content = await readFile(join(manifestsDir, file), 'utf-8');
      manifests.push(JSON.parse(content));
    }
  }

  // Generate runtime files
  const generator = new BootstrapGenerator(appName, manifests);
  const files = generator.generateRuntimeFiles();

  for (const file of files) {
    // docker-compose.test.yml goes in app root, other files in runtime/
    const targetDir = file.filename === 'docker-compose.test.yml'
      ? appDir
      : join(appDir, 'runtime');

    await writeFile(
      join(targetDir, file.filename),
      file.content
    );
  }
}

initApp().catch(err => {
  console.error('Failed to initialize app:', err);
  process.exit(1);
});
