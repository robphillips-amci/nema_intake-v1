import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import { validateManifest, type EntityManifest } from '../schema/manifest.js';
import type { ValidationResult, ValidationIssue } from '../schema/validation.js';

export interface LoadManifestResult {
  success: boolean;
  manifest?: EntityManifest;
  errors?: string[];
}

// Load and validate a manifest from a YAML or JSON file
export function loadManifestFromFile(filePath: string): LoadManifestResult {
  try {
    const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);

    if (!fs.existsSync(absolutePath)) {
      return {
        success: false,
        errors: [`File not found: ${absolutePath}`],
      };
    }

    const content = fs.readFileSync(absolutePath, 'utf-8');

    // Determine format by file extension
    if (filePath.endsWith('.json')) {
      return loadManifestFromJson(content);
    } else {
      return loadManifestFromYaml(content);
    }
  } catch (error) {
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Failed to read file'],
    };
  }
}

// Load and validate a manifest from a JSON string
export function loadManifestFromJson(jsonContent: string): LoadManifestResult {
  try {
    const parsed = JSON.parse(jsonContent);
    return loadManifestFromObject(parsed);
  } catch (error) {
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Failed to parse JSON'],
    };
  }
}

// Load and validate a manifest from a YAML string
export function loadManifestFromYaml(yamlContent: string): LoadManifestResult {
  try {
    const parsed = yaml.parse(yamlContent);
    return loadManifestFromObject(parsed);
  } catch (error) {
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Failed to parse YAML'],
    };
  }
}

// Load and validate a manifest from a JavaScript object
export function loadManifestFromObject(obj: unknown): LoadManifestResult {
  const validation = validateManifest(obj);

  if (!validation.success || !validation.data) {
    const errors = validation.errors?.issues.map((e) => {
      const pathStr = e.path.join('.');
      return pathStr ? `${pathStr}: ${e.message}` : e.message;
    }) || ['Unknown validation error'];

    return {
      success: false,
      errors,
    };
  }

  return {
    success: true,
    manifest: validation.data,
  };
}

// Validate a manifest without loading from file
export function validateManifestObject(manifest: unknown): ValidationResult {
  const result = validateManifest(manifest);
  const issues: ValidationIssue[] = [];

  if (!result.success && result.errors) {
    for (const zodIssue of result.errors.issues) {
      issues.push({
        severity: 'error',
        code: 'SCHEMA_VALIDATION',
        message: zodIssue.message,
        path: zodIssue.path.map(String),
      });
    }
  }

  return {
    valid: result.success,
    issues,
  };
}

// Load all manifests from a directory (supports JSON, YAML, YML)
export function loadManifestsFromDirectory(dirPath: string): Map<string, LoadManifestResult> {
  const results = new Map<string, LoadManifestResult>();

  if (!fs.existsSync(dirPath)) {
    return results;
  }

  const files = fs.readdirSync(dirPath).filter(
    (f) => f.endsWith('.json') || f.endsWith('.yaml') || f.endsWith('.yml')
  );

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const result = loadManifestFromFile(filePath);
    results.set(file, result);
  }

  return results;
}

// Recursively load all manifests from a directory tree (manifests/{namespace}/{entity}.json)
export function loadAllManifests(manifestsDir: string): LoadManifestResult[] {
  const results: LoadManifestResult[] = [];

  if (!fs.existsSync(manifestsDir)) {
    return results;
  }

  // Read namespace directories
  const entries = fs.readdirSync(manifestsDir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      // Load all manifests from this namespace directory
      const namespacePath = path.join(manifestsDir, entry.name);
      const manifestMap = loadManifestsFromDirectory(namespacePath);
      results.push(...Array.from(manifestMap.values()));
    } else if (entry.name.endsWith('.json') || entry.name.endsWith('.yaml') || entry.name.endsWith('.yml')) {
      // Also support flat files in root manifests directory
      const result = loadManifestFromFile(path.join(manifestsDir, entry.name));
      results.push(result);
    }
  }

  return results;
}

// Create a manifest key for storage
export function getManifestKey(manifest: EntityManifest): string {
  return `${manifest.namespace}:${manifest.entity}:${manifest.version || '1.0.0'}`;
}
