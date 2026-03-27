#!/usr/bin/env node
import { createInterface } from 'readline';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';
import { stdin as input, stdout as output } from 'process';
import pkg from 'pg';
const { Client } = pkg;

interface WizardAnswers {
  appName: string;
  mode: 'create' | 'regenerate' | 'reinit';
  withTests: boolean;
  withIntegration: boolean;
}

interface WizardOptions {
  clean: boolean;
  appName?: string;
}

class AppCreationWizard {
  private rl = createInterface({ input, output });
  private options: WizardOptions;

  constructor(options: WizardOptions = { clean: false }) {
    this.options = options;
  }

  async run(): Promise<void> {
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║     Cohesive Platform - App Creation Wizard              ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log();

    try {
      // Step 1: Show existing namespaces (skip if app name provided and clean flag set)
      if (!this.options.appName || !this.options.clean) {
        this.showExistingNamespaces();
        console.log();
      }

      // Step 2: Prompt for app name (or use provided)
      const answers = await this.promptForDetails();

      // Step 3: Show confirmation
      const confirmed = await this.confirmCreation(answers);

      if (!confirmed) {
        console.log('\n❌ App creation cancelled\n');
        this.rl.close();
        return;
      }

      // Step 4: Execute creation
      await this.createApp(answers);

      // Step 5: Show next steps
      this.showNextSteps(answers.appName, answers.mode);

    } catch (error) {
      console.error('\n❌ Error:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    } finally {
      this.rl.close();
    }
  }

  private showExistingNamespaces(): void {
    console.log('📁 Existing manifest namespaces:');
    console.log();

    const manifestsDir = join(process.cwd(), 'manifests');

    if (!existsSync(manifestsDir)) {
      console.log('  (no manifests found - this will be your first app!)');
      return;
    }

    const namespaces = readdirSync(manifestsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .filter(dirent => !dirent.name.startsWith('.'))
      .map(dirent => dirent.name);

    if (namespaces.length === 0) {
      console.log('  (no manifests found - this will be your first app!)');
      return;
    }

    namespaces.forEach(ns => {
      const manifestFiles = readdirSync(join(manifestsDir, ns))
        .filter(f => f.endsWith('.json'));
      console.log(`  • ${ns} (${manifestFiles.length} entities)`);
    });
  }

  private async promptForDetails(): Promise<WizardAnswers> {
    console.log('┌─────────────────────────────────────────────────────────┐');
    console.log('│ Step 1: App Configuration                               │');
    console.log('└─────────────────────────────────────────────────────────┘');
    console.log();

    // Use provided app name or prompt
    let appName: string;
    if (this.options.appName) {
      appName = this.options.appName;
      console.log(`📝 App name: ${appName} (provided via --app flag)`);
      console.log();
    } else {
      appName = await this.question(
        '📝 Enter app name (e.g., emergency-mgmt, brca, supply-chain):\n   '
      );
    }

    // Validate app name format
    this.validateAppNameFormat(appName);

    // Check if app already exists
    const appExists = this.checkAppExists(appName);
    let mode: 'create' | 'regenerate' | 'reinit' = 'create';

    // Handle clean flag
    if (appExists && this.options.clean) {
      console.log();
      console.log('🧹 Clean mode: Complete cleanup (database + filesystem)');
      console.log();

      // Step 1: Drop database tables
      console.log('Step 1: Database cleanup');
      await this.dropDatabaseTables(appName);
      console.log();

      // Step 2: Remove app directory
      console.log('Step 2: Filesystem cleanup');
      const appDir = join(process.cwd(), 'apps', appName);
      console.log('  🗑️  Removing app directory...');
      execSync(`rm -rf "${appDir}"`, {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log(`  ✓ Removed apps/${appName}/`);
      console.log();

      mode = 'create';
    } else if (appExists) {
      console.log();
      console.log('⚠️  App already exists!');
      console.log();
      mode = await this.promptForExistingAppAction(appName);
    }

    // Check if manifests exist (only for new apps)
    if (mode === 'create') {
      const manifestsExist = this.checkManifestsExist(appName);

      if (!manifestsExist) {
        console.log();
        console.log(`⚠️  Warning: No manifests found in manifests/${appName}/`);
        console.log('   You will need to create entity manifests before generating code.');
        console.log();

        const proceed = await this.question('Continue anyway? (y/N): ');
        if (proceed.toLowerCase() !== 'y') {
          throw new Error('App creation cancelled - please create manifests first');
        }
      }
    }

    console.log();
    console.log('┌─────────────────────────────────────────────────────────┐');
    console.log('│ Step 2: Testing Options                                 │');
    console.log('└─────────────────────────────────────────────────────────┘');
    console.log();

    // Prompt for test options
    const withTestsInput = await this.question(
      '🧪 Generate and run unit tests? (Y/n): '
    );
    const withTests = withTestsInput.toLowerCase() !== 'n';

    let withIntegration = false;
    if (withTests) {
      const withIntegrationInput = await this.question(
        '🔧 Run integration tests? (requires Docker) (y/N): '
      );
      withIntegration = withIntegrationInput.toLowerCase() === 'y';
    }

    return { appName, mode, withTests, withIntegration };
  }

  private async promptForExistingAppAction(appName: string): Promise<'regenerate' | 'reinit'> {
    console.log('┌─────────────────────────────────────────────────────────┐');
    console.log('│ Existing App Detected                                    │');
    console.log('└─────────────────────────────────────────────────────────┘');
    console.log();
    console.log(`App exists at: apps/${appName}/`);
    console.log();
    console.log('Choose an action:');
    console.log();
    console.log('  1. Regenerate (Safe)');
    console.log('     • Updates all generated files in apps/${appName}/generated/');
    console.log('     • Preserves custom code in apps/${appName}/custom/');
    console.log('     • Preserves runtime files (server.ts, etc.)');
    console.log('     • Recommended for updating after manifest changes');
    console.log();
    console.log('  2. Re-initialize (Destructive)');
    console.log('     ⚠️  WARNING: This will overwrite:');
    console.log('     • package.json, tsconfig files');
    console.log('     • docker-compose.yml');
    console.log('     • Runtime files (server.ts, migrate.ts, etc.)');
    console.log('     • Custom styles and tailwind config');
    console.log('     ✓ Generated files will be updated (apps/${appName}/generated/)');
    console.log('     ⚠️  Custom code may be lost - backup first!');
    console.log();
    console.log('  3. Cancel');
    console.log();

    const choice = await this.question('Enter your choice (1/2/3): ');

    switch (choice.trim()) {
      case '1':
        return 'regenerate';
      case '2':
        console.log();
        console.log('⚠️  RE-INITIALIZATION WARNING ⚠️');
        console.log();
        console.log('This action will:');
        console.log('  • Overwrite configuration files (package.json, tsconfig, etc.)');
        console.log('  • Overwrite runtime files (server.ts, migrate.ts, etc.)');
        console.log('  • Potentially lose custom modifications');
        console.log();
        console.log('Make sure you have:');
        console.log('  ✓ Committed your changes to git');
        console.log('  ✓ Backed up any custom modifications');
        console.log('  ✓ Saved any important configuration');
        console.log();

        const confirm = await this.question('Type "REINIT" to confirm re-initialization: ');
        if (confirm.trim() !== 'REINIT') {
          throw new Error('Re-initialization cancelled - confirmation not provided');
        }
        return 'reinit';
      case '3':
      default:
        throw new Error('App creation cancelled by user');
    }
  }

  private validateAppNameFormat(appName: string): void {
    if (!appName || appName.trim() === '') {
      throw new Error('App name cannot be empty');
    }

    // Check naming convention (lowercase, hyphens only)
    if (!/^[a-z][a-z0-9-]*$/.test(appName)) {
      throw new Error(
        'App name must be lowercase, start with a letter, and contain only letters, numbers, and hyphens'
      );
    }

    // Check reserved names
    const reservedNames = ['admin', 'system', 'api', 'app', 'test', 'demo'];
    if (reservedNames.includes(appName)) {
      throw new Error(`App name "${appName}" is reserved. Please choose a different name.`);
    }
  }

  private checkAppExists(appName: string): boolean {
    const appDir = join(process.cwd(), 'apps', appName);
    return existsSync(appDir);
  }

  private checkManifestsExist(appName: string): boolean {
    const manifestsDir = join(process.cwd(), 'manifests', appName);

    if (!existsSync(manifestsDir)) {
      return false;
    }

    const manifestFiles = readdirSync(manifestsDir)
      .filter(f => f.endsWith('.json'));

    return manifestFiles.length > 0;
  }

  private extractTableNames(appName: string): string[] {
    const migrationsDir = join(process.cwd(), 'apps', appName, 'generated', 'api', 'migrations');

    if (!existsSync(migrationsDir)) {
      return [];
    }

    const migrationFiles = readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'));

    const tableNames: string[] = [];

    for (const file of migrationFiles) {
      const content = readFileSync(join(migrationsDir, file), 'utf-8');
      // Match CREATE TABLE table_name or DROP TABLE IF EXISTS table_name
      const matches = content.match(/(?:CREATE TABLE|DROP TABLE IF EXISTS)\s+(\w+)/gi);
      if (matches) {
        for (const match of matches) {
          const tableName = match.replace(/(?:CREATE TABLE|DROP TABLE IF EXISTS)\s+/i, '').trim();
          if (!tableNames.includes(tableName)) {
            tableNames.push(tableName);
          }
        }
      }
    }

    return tableNames;
  }

  private async dropDatabaseTables(appName: string): Promise<void> {
    const tableNames = this.extractTableNames(appName);

    if (tableNames.length === 0) {
      console.log('  ℹ️  No existing tables found (app may not have been migrated yet)');
      return;
    }

    console.log(`  📊 Found ${tableNames.length} tables: ${tableNames.join(', ')}`);

    // Try to connect to the database
    const client = new Client({
      host: 'localhost',
      port: 5432,
      database: appName,
      user: 'postgres',
      password: 'postgres',
    });

    try {
      console.log('  🔌 Connecting to database...');
      await client.connect();
      console.log('  ✓ Connected');

      // Drop tables in reverse order (to handle foreign key dependencies)
      for (const tableName of tableNames.reverse()) {
        console.log(`  🗑️  Dropping table: ${tableName}`);
        await client.query(`DROP TABLE IF EXISTS ${tableName} CASCADE`);
      }

      console.log('  ✓ All tables dropped');
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('ECONNREFUSED')) {
          console.log('  ⚠️  Database not running - skipping database cleanup');
          console.log('     (Tables will be dropped when migrations run)');
        } else if (error.message.includes('does not exist')) {
          console.log('  ℹ️  Database does not exist yet - skipping cleanup');
        } else {
          console.log(`  ⚠️  Database cleanup failed: ${error.message}`);
          console.log('     (Tables will be dropped when migrations run)');
        }
      }
    } finally {
      try {
        await client.end();
      } catch {
        // Ignore disconnection errors
      }
    }
  }

  private async confirmCreation(answers: WizardAnswers): Promise<boolean> {
    console.log();
    console.log('┌─────────────────────────────────────────────────────────┐');
    console.log('│ Step 3: Confirmation                                     │');
    console.log('└─────────────────────────────────────────────────────────┘');
    console.log();

    if (answers.mode === 'create') {
      console.log('🎯 The wizard will:');
      console.log();
      console.log('  1. Initialize app structure');
      console.log('     • Copy templates and configuration');
      console.log('     • Create directory structure');
      console.log('     • Set up custom styles and hooks');
      console.log('     • Integrate MCP (conversational AI)');
      console.log();
      console.log('  2. Generate code from manifests');
      console.log('     • OpenAPI specifications');
      console.log('     • Zod validation schemas');
      console.log('     • SQL migrations');
      console.log('     • Database repositories');
      console.log('     • Express API routes');
      console.log('     • Vue.js UI components');
      console.log('     • Runtime integration files');
      console.log('     • Custom hooks scaffolding');
      console.log('     • Test suites');
      console.log();
      console.log('  3. Validate generation');
      console.log('     • Check all files generated');
      console.log('     • Verify TypeScript compilation');
      console.log('     • Validate SQL migrations');
      if (answers.withTests) {
        console.log('     • Run unit tests');
      }
      if (answers.withIntegration) {
        console.log('     • Set up test database (Docker)');
        console.log('     • Run integration tests');
        console.log('     • Clean up test environment');
      }
    } else if (answers.mode === 'regenerate') {
      console.log('🔄 The wizard will regenerate:');
      console.log();
      console.log('  ✅ Safe operation - preserves custom code');
      console.log();
      console.log('  • OpenAPI specifications');
      console.log('  • Zod validation schemas');
      console.log('  • SQL migrations');
      console.log('  • Database repositories');
      console.log('  • Express API routes');
      console.log('  • Vue.js UI components');
      console.log('  • Runtime integration files');
      console.log('  • Custom hooks scaffolding');
      console.log('  • Test suites');
      console.log();
      console.log('  ✓ Preserved:');
      console.log('    • Custom code (apps/' + answers.appName + '/custom/)');
      console.log('    • Runtime files (apps/' + answers.appName + '/runtime/)');
      console.log('    • Configuration files (package.json, tsconfig, etc.)');
      console.log();
      console.log('  Validation:');
      console.log('    • Check all files generated');
      console.log('    • Verify TypeScript compilation');
      console.log('    • Validate SQL migrations');
      if (answers.withTests) {
        console.log('    • Run unit tests');
      }
      if (answers.withIntegration) {
        console.log('    • Set up test database (Docker)');
        console.log('    • Run integration tests');
        console.log('    • Clean up test environment');
      }
    } else if (answers.mode === 'reinit') {
      console.log('⚠️  DESTRUCTIVE OPERATION WARNING');
      console.log();
      console.log('  The wizard will:');
      console.log();
      console.log('  1. Re-initialize app structure (⚠️  OVERWRITES)');
      console.log('     ⚠️  package.json, tsconfig files');
      console.log('     ⚠️  docker-compose.yml');
      console.log('     ⚠️  Runtime files (server.ts, migrate.ts, etc.)');
      console.log('     ⚠️  Custom styles and tailwind config');
      console.log();
      console.log('  2. Regenerate all code');
      console.log('     • All generated files (apps/' + answers.appName + '/generated/)');
      console.log();
      console.log('  3. Validate generation');
      console.log('     • Check all files generated');
      console.log('     • Verify TypeScript compilation');
      console.log('     • Validate SQL migrations');
      if (answers.withTests) {
        console.log('     • Run unit tests');
      }
      if (answers.withIntegration) {
        console.log('     • Set up test database (Docker)');
        console.log('     • Run integration tests');
        console.log('     • Clean up test environment');
      }
      console.log();
      console.log('  💡 Tip: Commit your changes to git before proceeding');
    }

    console.log();
    console.log(`📦 App name: ${answers.appName}`);
    console.log(`📍 Location: apps/${answers.appName}/`);
    console.log(`🎬 Mode: ${answers.mode}${this.options.clean && answers.mode === 'create' ? ' (clean)' : ''}`);
    console.log(`🧪 Unit tests: ${answers.withTests ? 'Yes' : 'No'}`);
    console.log(`🔧 Integration tests: ${answers.withIntegration ? 'Yes (requires Docker)' : 'No'}`);
    console.log();

    const actionWord = answers.mode === 'create' ? 'creation' : answers.mode === 'regenerate' ? 'regeneration' : 're-initialization';
    const confirm = await this.question(`Proceed with app ${actionWord}? (Y/n): `);
    return confirm.toLowerCase() !== 'n';
  }

  private async createApp(answers: WizardAnswers): Promise<void> {
    console.log();
    console.log('═══════════════════════════════════════════════════════════');
    const actionTitle = answers.mode === 'create' ? 'Creating App' :
                       answers.mode === 'regenerate' ? 'Regenerating App' :
                       'Re-initializing App';
    console.log(`  ${actionTitle}: ${answers.appName}`);
    console.log('═══════════════════════════════════════════════════════════');
    console.log();

    try {
      // For reinit mode, delete the app directory first
      if (answers.mode === 'reinit') {
        console.log('🗑️  Removing existing app directory...');
        const appDir = join(process.cwd(), 'apps', answers.appName);
        execSync(`rm -rf "${appDir}"`, {
          stdio: 'inherit',
          cwd: process.cwd(),
        });
        console.log('  ✓ Directory removed');
        console.log();
      }

      // Build the command
      let command = `npm run generate:app ${answers.appName}`;

      if (answers.withTests) {
        command += ' -- --with-tests';
      }

      if (answers.withIntegration) {
        command += ' --with-integration';
      }

      console.log(`💻 Running: ${command}`);
      console.log();

      // Execute the command
      execSync(command, {
        stdio: 'inherit',
        cwd: process.cwd(),
      });

      console.log();
      console.log('═══════════════════════════════════════════════════════════');
      const successMessage = answers.mode === 'create' ? '✅ App Created Successfully!' :
                            answers.mode === 'regenerate' ? '✅ App Regenerated Successfully!' :
                            '✅ App Re-initialized Successfully!';
      console.log(`  ${successMessage}`);
      console.log('═══════════════════════════════════════════════════════════');

    } catch (error) {
      console.error();
      console.error('═══════════════════════════════════════════════════════════');
      const errorMessage = answers.mode === 'create' ? '❌ App Creation Failed' :
                          answers.mode === 'regenerate' ? '❌ App Regeneration Failed' :
                          '❌ App Re-initialization Failed';
      console.error(`  ${errorMessage}`);
      console.error('═══════════════════════════════════════════════════════════');
      throw error;
    }
  }

  private showNextSteps(appName: string, mode: 'create' | 'regenerate' | 'reinit'): void {
    console.log();
    console.log('┌─────────────────────────────────────────────────────────┐');
    console.log('│ Next Steps                                               │');
    console.log('└─────────────────────────────────────────────────────────┘');
    console.log();

    if (mode === 'create' || mode === 'reinit') {
      console.log('🚀 Your app is ready! Here\'s how to run it:');
      console.log();
      console.log(`  1. Navigate to the app directory:`);
      console.log(`     cd apps/${appName}`);
      console.log();
      console.log(`  2. Start the database (Docker):`);
      console.log(`     npm run up`);
      console.log();
      console.log(`  3. Run database migrations:`);
      console.log(`     npm run migrate`);
      console.log();
      console.log(`  4. Start the development server:`);
      console.log(`     npm run dev`);
      console.log();
      console.log(`  5. Open your browser:`);
      console.log(`     http://localhost:3000`);
      console.log();
      console.log('───────────────────────────────────────────────────────────');
      console.log();
      console.log('💬 Conversational AI enabled:');
      console.log('   • Chat endpoint: http://localhost:3000/api/chat');
      console.log('   • ChatWidget is available in the UI (bottom-right corner)');
    } else {
      console.log('🔄 Your app has been regenerated!');
      console.log();
      console.log(`  If the app is running, you may need to:`);
      console.log(`  1. Restart the development server (Ctrl+C, then npm run dev)`);
      console.log(`  2. Run new migrations (if database schema changed):`);
      console.log(`     cd apps/${appName}`);
      console.log(`     npm run migrate`);
      console.log();
      console.log(`  If the app is not running yet:`);
      console.log(`  1. Navigate to the app directory:`);
      console.log(`     cd apps/${appName}`);
      console.log(`  2. Start the database: npm run up`);
      console.log(`  3. Run migrations: npm run migrate`);
      console.log(`  4. Start the server: npm run dev`);
      console.log();
      console.log('───────────────────────────────────────────────────────────');
    }

    console.log();
    console.log('📚 Useful commands:');
    console.log(`   • Regenerate: npm run create:app (or npm run generate:app ${appName})`);
    console.log(`   • Run tests: cd apps/${appName} && npm test`);
    console.log(`   • View logs: cd apps/${appName} && npm run log`);
    console.log(`   • Stop database: cd apps/${appName} && npm run down`);
    console.log();
    console.log('📖 Documentation:');
    console.log('   • App Development: docs/app-development-guide.md');
    console.log('   • Architecture: docs/ARCHITECTURE.md');
    console.log('   • MCP Integration: packages/@cohesive/mcp/README.md');
    console.log();
  }

  private question(query: string): Promise<string> {
    return new Promise(resolve => {
      this.rl.question(query, resolve);
    });
  }
}

// Parse command-line arguments
function parseArgs(): WizardOptions {
  const args = process.argv.slice(2);
  const options: WizardOptions = { clean: false };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--clean' || arg === '-c') {
      options.clean = true;
    } else if (arg === '--app' || arg === '-a') {
      options.appName = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: npm run create:app [options]');
      console.log();
      console.log('Options:');
      console.log('  --clean, -c           Complete cleanup: drop database tables + remove app directory');
      console.log('  --app <name>, -a      Specify app name (skip interactive prompt)');
      console.log('  --help, -h            Show this help message');
      console.log();
      console.log('Clean Mode:');
      console.log('  The --clean flag performs a complete reset:');
      console.log('  1. Drops all database tables for the app (if DB is running)');
      console.log('  2. Removes the app directory from filesystem');
      console.log('  3. Creates a fresh app from scratch');
      console.log();
      console.log('  Note: If database is not running, only filesystem is cleaned.');
      console.log('        Tables will be dropped when migrations run during creation.');
      console.log();
      console.log('Examples:');
      console.log('  npm run create:app');
      console.log('  npm run create:app -- --clean');
      console.log('  npm run create:app -- --app brca --clean');
      console.log('  npm run create:app -- -a my-app -c');
      console.log();
      process.exit(0);
    } else if (!arg.startsWith('-')) {
      // Treat as app name if no flag
      options.appName = arg;
    }
  }

  return options;
}

// Run the wizard
const options = parseArgs();
const wizard = new AppCreationWizard(options);
wizard.run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
