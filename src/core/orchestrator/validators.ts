import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';
import type { ValidationResult } from './types.js';
import { pluralize } from '../utils/pluralization.js';

export class PreFlightValidator {
  checkManifestsExist(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const manifestsDir = join(process.cwd(), 'manifests', appName);

    // Check directory exists
    if (!existsSync(manifestsDir)) {
      result.valid = false;
      result.errors.push(`No manifests found for app '${appName}'`);
      result.errors.push(`Expected: manifests/${appName}/*.json`);
      return result;
    }

    // Check for JSON files
    const files = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    if (files.length === 0) {
      result.valid = false;
      result.errors.push(`No manifests found for app '${appName}'`);
      result.errors.push(`Expected: manifests/${appName}/*.json`);
      return result;
    }

    // Validate each JSON file
    for (const file of files) {
      try {
        const content = readFileSync(join(manifestsDir, file), 'utf-8');
        JSON.parse(content);
      } catch (err) {
        result.valid = false;
        result.errors.push(`Invalid JSON in ${file}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return result;
  }

  checkAppStructure(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);

    // Check required directories
    const requiredDirs = ['runtime', 'custom', 'generated'];
    for (const dir of requiredDirs) {
      const dirPath = join(appDir, dir);
      if (!existsSync(dirPath)) {
        result.valid = false;
        result.errors.push(`Missing directory: apps/${appName}/${dir}/`);
      }
    }

    // Check package.json exists
    const packageJsonPath = join(appDir, 'package.json');
    if (!existsSync(packageJsonPath)) {
      result.valid = false;
      result.errors.push(`Missing file: apps/${appName}/package.json`);
    }

    // Warn if node_modules missing
    const nodeModulesPath = join(appDir, 'node_modules');
    if (!existsSync(nodeModulesPath)) {
      result.warnings.push(`node_modules not found - run npm install in apps/${appName}`);
    }

    return result;
  }
}

export class PostGenerationValidator {
  checkGeneratedFiles(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const manifestsDir = join(process.cwd(), 'manifests', appName);

    // Load manifests to get entity list
    if (!existsSync(manifestsDir)) {
      result.valid = false;
      result.errors.push('Cannot validate generated files: manifests not found');
      return result;
    }

    const manifestFiles = readdirSync(manifestsDir).filter(f => f.endsWith('.json'));
    const entities: string[] = [];

    for (const file of manifestFiles) {
      try {
        const content = JSON.parse(readFileSync(join(manifestsDir, file), 'utf-8'));
        entities.push(content.entity.toLowerCase());
      } catch (err) {
        result.warnings.push(`Could not parse ${file}`);
      }
    }

    // Check API files for each entity
    // Note: Each generator uses different naming conventions:
    // - OpenAPI/Routes: plural lowercase (documents.yaml, incidents.ts)
    // - Schemas: singular capitalized (Document.ts, Incident.ts)
    // - Repositories: singular capitalized + suffix (DocumentRepository.ts)
    // - Migrations: create_ prefix + plural lowercase (create_documents.sql)
    const missingApiFiles: string[] = [];
    for (const entity of entities) {
      const pluralLower = pluralize(entity);  // Centralized pluralization: facility → facilities, equipment → equipment
      const singularCap = entity.charAt(0).toUpperCase() + entity.slice(1);  // Document, Incident

      const apiFiles = [
        `generated/api/openapi/${pluralLower}.yaml`,
        `generated/api/schemas/${singularCap}.ts`,
        `generated/api/routes/${pluralLower}.ts`,
        `generated/api/repositories/${singularCap}Repository.ts`,
        `generated/api/migrations/create_${pluralLower}.sql`,
      ];

      for (const file of apiFiles) {
        if (!existsSync(join(appDir, file))) {
          missingApiFiles.push(file);
        }
      }
    }

    if (missingApiFiles.length > 0) {
      result.valid = false;
      result.errors.push('Missing API files:', ...missingApiFiles.map(f => `  - ${f}`));
    }

    // Check UI files for each entity
    // Note: Composables use plural names with capitalized first letter (e.g., useDocuments.ts)
    const missingUiFiles: string[] = [];
    for (const entity of entities) {
      const pluralEntity = pluralize(entity);  // Centralized pluralization
      const capitalizedPlural = pluralEntity.charAt(0).toUpperCase() + pluralEntity.slice(1);
      const uiFiles = [
        `generated/web/composables/use${capitalizedPlural}.ts`,
      ];

      for (const file of uiFiles) {
        if (!existsSync(join(appDir, file))) {
          missingUiFiles.push(file);
        }
      }
    }

    // Check shared UI files
    const sharedUiFiles = [
      'generated/web/router/index.ts',
      'generated/web/types/api-types.ts',  // Actual filename is api-types.ts, not index.ts
    ];

    for (const file of sharedUiFiles) {
      if (!existsSync(join(appDir, file))) {
        missingUiFiles.push(file);
      }
    }

    if (missingUiFiles.length > 0) {
      result.valid = false;
      result.errors.push('Missing UI files:', ...missingUiFiles.map(f => `  - ${f}`));
    }

    return result;
  }

  async runGeneratedTests(appName: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);

    if (!existsSync(join(appDir, 'tests'))) {
      result.warnings.push('No tests directory found');
      return result;
    }

    try {
      // Run tests in app directory
      execSync('npm test', {
        cwd: appDir,
        stdio: 'pipe',
        encoding: 'utf-8',
      });
    } catch (err: any) {
      result.valid = false;
      result.errors.push('Tests failed');

      if (err.stdout) {
        result.errors.push('Output:', err.stdout.toString());
      }
      if (err.stderr) {
        result.errors.push('Errors:', err.stderr.toString());
      }
    }

    return result;
  }
}

export class ReadinessValidator {
  checkCanBuild(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const tsconfigPath = join(appDir, 'tsconfig.json');

    if (!existsSync(tsconfigPath)) {
      result.warnings.push('tsconfig.json not found - cannot check TypeScript compilation');
      return result;
    }

    try {
      // Run build command (compiles API and UI separately)
      execSync('npm run build', {
        cwd: appDir,
        stdio: 'pipe',
        encoding: 'utf-8',
      });
    } catch (err: any) {
      result.valid = false;
      result.errors.push('Build failed');

      if (err.stdout) {
        result.errors.push(err.stdout.toString());
      }
      if (err.stderr) {
        result.errors.push(err.stderr.toString());
      }
    }

    return result;
  }

  checkCanMigrate(appName: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    const appDir = join(process.cwd(), 'apps', appName);
    const migrationsDir = join(appDir, 'generated/api/migrations');

    if (!existsSync(migrationsDir)) {
      result.warnings.push('No migrations directory found');
      return result;
    }

    const sqlFiles = readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
    if (sqlFiles.length === 0) {
      result.warnings.push('No SQL migration files found');
      return result;
    }

    // Basic SQL syntax validation (check for common keywords)
    for (const file of sqlFiles) {
      const content = readFileSync(join(migrationsDir, file), 'utf-8');

      // Very basic validation - check for SQL keywords
      const hasCreate = /CREATE\s+TABLE/i.test(content);
      const hasValidSyntax = !(/TABLEX|CREAT TABLE|CRETE/i.test(content));

      if (!hasCreate) {
        result.warnings.push(`${file}: No CREATE TABLE statement found`);
      }

      if (!hasValidSyntax) {
        result.valid = false;
        result.errors.push(`Invalid SQL syntax in ${file}`);
      }
    }

    return result;
  }
}
