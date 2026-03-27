import { existsSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';
import type { OrchestratorOptions, OrchestratorResult, OrchestratorMode } from './types.js';
import { PreFlightValidator, PostGenerationValidator, ReadinessValidator } from './validators.js';
import { IntegrationValidator } from './validators/IntegrationValidator.js';

export class AppOrchestrator {
  private preFlightValidator = new PreFlightValidator();
  private postGenerationValidator = new PostGenerationValidator();
  private readinessValidator = new ReadinessValidator();
  private integrationValidator = new IntegrationValidator();

  async run(options: OrchestratorOptions): Promise<OrchestratorResult> {
    const result: OrchestratorResult = {
      success: false,
      mode: this.detectMode(options.appName),
      stepsCompleted: [],
      stepsFailed: [],
      validationResults: [],
      readyToRun: false,
    };

    console.log(result.mode === 'init' ? '🚀 Initializing app:' : '🔄 Regenerating app:', options.appName);
    console.log();

    // Phase 1: Pre-flight validation
    console.log('📋 Pre-flight checks...');
    const preFlightResult = this.preFlightValidator.checkManifestsExist(options.appName);
    result.validationResults.push(preFlightResult);

    if (!preFlightResult.valid) {
      console.log('❌ Pre-flight checks failed');
      preFlightResult.errors.forEach(err => console.log('  ', err));
      return result;
    }

    console.log('  ✓ Manifests found');

    if (result.mode === 'regenerate') {
      const structureResult = this.preFlightValidator.checkAppStructure(options.appName);
      result.validationResults.push(structureResult);

      if (!structureResult.valid) {
        console.log('❌ App structure check failed');
        structureResult.errors.forEach(err => console.log('  ', err));
        return result;
      }

      console.log('  ✓ App structure intact');
    } else {
      console.log('  ✓ Apps directory ready');
    }

    console.log();

    // Phase 2: Initialize (init mode only)
    if (result.mode === 'init') {
      try {
        console.log('📦 Phase 1: Initialize app structure');
        await this.runInit(options.appName);
        result.stepsCompleted.push('init');
        console.log('  ✓ App initialized');
        console.log();
      } catch (err) {
        console.log('❌ Initialization failed:', err);
        result.stepsFailed.push('init');
        return result;
      }
    } else {
      console.log('⏭️  Skipping initialization (app exists)');
      console.log();
    }

    // Phase 3: Run generators
    try {
      console.log('🔧 Phase 2: Generate code (10 steps)');
      await this.runGenerators(options.appName);
      result.stepsCompleted.push('generators');
      console.log();
    } catch (err) {
      console.log('❌ Code generation failed:', err);
      result.stepsFailed.push('generators');
      return result;
    }

    // Phase 4: Post-generation validation
    console.log('✅ Post-generation validation');
    const postGenResult = this.postGenerationValidator.checkGeneratedFiles(options.appName);
    result.validationResults.push(postGenResult);

    if (!postGenResult.valid) {
      console.log('❌ Post-generation validation failed');
      postGenResult.errors.forEach(err => console.log('  ', err));
      return result;
    }

    console.log('  ✓ All files generated');
    console.log();

    // Phase 5: Readiness checks
    console.log('🎯 Readiness check');
    const buildResult = this.readinessValidator.checkCanBuild(options.appName);
    result.validationResults.push(buildResult);

    if (buildResult.valid) {
      console.log('  ✓ TypeScript compiles');
    } else {
      console.log('  ⚠️  TypeScript compilation issues');
      buildResult.errors.forEach(err => console.log('    ', err));
    }

    const migrateResult = this.readinessValidator.checkCanMigrate(options.appName);
    result.validationResults.push(migrateResult);

    if (migrateResult.valid) {
      console.log('  ✓ Migrations valid');
    } else {
      console.log('  ⚠️  Migration issues');
      migrateResult.errors.forEach(err => console.log('    ', err));
    }

    // Optional: Run tests
    if (options.withTests) {
      console.log('  Running tests...');
      const testResult = await this.postGenerationValidator.runGeneratedTests(options.appName);
      result.validationResults.push(testResult);

      if (testResult.valid) {
        console.log('  ✓ Tests passed');
      } else {
        console.log('  ❌ Tests failed');
        testResult.errors.forEach(err => console.log('    ', err));
      }

      // Integration testing phase (optional, only if unit tests passed)
      if (options.withIntegration && testResult.valid) {
        console.log();
        console.log('🧪 Integration Testing');

        try {
          // Setup database
          console.log('  Setting up test database...');
          const setupResult = await this.integrationValidator.setupTestDatabase(options.appName);
          result.validationResults.push(setupResult);

          if (!setupResult.valid) {
            console.log('  ❌ Database setup failed');
            setupResult.errors.forEach(err => console.log('    ', err));
            result.integrationTestsPassed = false;
            return result;
          }
          console.log('  ✓ Database ready');

          // Wait for database
          console.log('  Waiting for database...');
          await this.integrationValidator.waitForDatabase(options.appName, 30000);
          console.log('  ✓ Database connection established');

          // Run migrations
          console.log('  Running migrations...');
          await this.integrationValidator.runMigrations(options.appName);
          console.log('  ✓ Migrations complete');

          // Run integration tests
          console.log('  Running integration tests...');
          const integrationResult = await this.integrationValidator.runIntegrationTests(options.appName);
          result.validationResults.push(integrationResult);

          if (integrationResult.valid) {
            console.log('  ✓ Integration tests passed');
            result.integrationTestsPassed = true;
          } else {
            console.log('  ❌ Integration tests failed');
            integrationResult.errors.forEach(err => console.log('    ', err));
            result.integrationTestsPassed = false;
          }
        } catch (error) {
          console.log('  ❌ Integration testing error:', error instanceof Error ? error.message : String(error));
          result.integrationTestsPassed = false;
          result.validationResults.push({
            valid: false,
            errors: [`Integration testing error: ${error instanceof Error ? error.message : String(error)}`],
            warnings: [],
          });
        } finally {
          // CRITICAL: Always teardown, even on failure
          console.log('  Cleaning up test database...');
          await this.integrationValidator.teardownTestDatabase(options.appName);
          console.log('  ✓ Cleanup complete');
        }
      }
    }

    console.log();

    // Final result
    result.success = result.validationResults.every(v => v.valid);
    result.readyToRun = result.success;

    if (result.success) {
      console.log('✅ App ready:', `apps/${options.appName}`);
      console.log();
      console.log('Next steps:');
      console.log(`  cd apps/${options.appName}`);
      console.log('  npm run migrate');
      console.log('  npm run dev');
    } else {
      console.log('❌ App generation completed with errors');
    }

    return result;
  }

  private detectMode(appName: string): OrchestratorMode {
    const appDir = join(process.cwd(), 'apps', appName);
    return existsSync(appDir) ? 'regenerate' : 'init';
  }

  private async runInit(appName: string): Promise<void> {
    // Call existing init-app script
    // Use --no-install flag to skip npm install (dependencies handled by workspace)
    execSync(`npm run init-app ${appName} -- --no-install`, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });
  }

  private async runGenerators(appName: string): Promise<void> {
    const generators = [
      { name: 'OpenAPI specs', command: 'generate:openapi' },
      { name: 'Zod schemas', command: 'generate:schemas' },
      { name: 'SQL migrations', command: 'generate:migrations' },
      { name: 'Repositories', command: 'generate:repositories' },
      { name: 'Express routes', command: 'generate:routes' },
      { name: 'Runtime files', command: 'generate:runtime' },
      { name: 'Custom hooks', command: 'generate:hooks' },
      { name: 'Vue components', command: 'generate:ui' },
      { name: 'Test files', command: 'generate:tests' },
    ];

    for (let i = 0; i < generators.length; i++) {
      const gen = generators[i];
      const stepNum = i + 1;
      const startTime = Date.now();

      process.stdout.write(`  [${stepNum}/${generators.length}] ${gen.name}...`);

      try {
        execSync(`npm run ${gen.command} ${appName}`, {
          stdio: 'pipe',
          cwd: process.cwd(),
        });

        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(` ✓ (${duration}s)`);
      } catch (err) {
        console.log(' ❌');
        throw new Error(`Generator ${gen.command} failed: ${err}`);
      }
    }
  }

  private reportProgress(step: string, status: 'running' | 'complete' | 'failed'): void {
    // Placeholder
  }
}
