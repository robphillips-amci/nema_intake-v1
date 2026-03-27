import { join, dirname } from 'path';
import { existsSync, readFileSync } from 'fs';

/**
 * Find the monorepo root by looking for package.json with workspaces
 */
export function findMonorepoRoot(): string {
  let currentDir = process.cwd();

  // Traverse up until we find package.json with workspaces
  while (currentDir !== '/') {
    const packageJsonPath = join(currentDir, 'package.json');

    if (existsSync(packageJsonPath)) {
      try {
        const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));

        // Check if this is the monorepo root (has workspaces)
        if (packageJson.workspaces) {
          return currentDir;
        }
      } catch (err) {
        // Invalid package.json, keep searching
      }
    }

    currentDir = dirname(currentDir);
  }

  throw new Error('Could not find monorepo root (no package.json with workspaces found)');
}

/**
 * Get path to manifests directory relative to monorepo root
 */
export function getManifestsDir(appName: string): string {
  const root = findMonorepoRoot();
  return join(root, 'manifests', appName);
}

/**
 * Get path to apps directory relative to monorepo root
 */
export function getAppsDir(appName: string): string {
  const root = findMonorepoRoot();
  return join(root, 'apps', appName);
}

/**
 * Get path to generated output directory
 */
export function getGeneratedDir(appName: string, type: 'api' | 'web', subdir?: string): string {
  const appsDir = getAppsDir(appName);
  const parts = ['generated', type];
  if (subdir) {
    parts.push(subdir);
  }
  return join(appsDir, ...parts);
}

/**
 * Get path to custom directory
 */
export function getCustomDir(appName: string, subdir?: string): string {
  const appsDir = getAppsDir(appName);
  const parts = ['custom'];
  if (subdir) {
    parts.push(subdir);
  }
  return join(appsDir, ...parts);
}

/**
 * Get path to runtime directory
 */
export function getRuntimeDir(appName: string): string {
  const appsDir = getAppsDir(appName);
  return join(appsDir, 'runtime');
}

/**
 * Load manifests for a specific app
 */
export async function loadAppManifests(appName: string): Promise<any[]> {
  const { readdir, readFile, stat } = await import('fs/promises');
  const manifestDir = getManifestsDir(appName);

  // Check if directory exists
  try {
    const stats = await stat(manifestDir);
    if (!stats.isDirectory()) {
      throw new Error(`Manifest directory not found: ${manifestDir}`);
    }
  } catch (err) {
    throw new Error(`No manifests found for app '${appName}'. Expected directory: ${manifestDir}`);
  }

  const manifests: any[] = [];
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
