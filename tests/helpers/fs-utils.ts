import { rmSync, existsSync, mkdirSync } from 'fs';

/**
 * Robust directory removal with retries for locked/busy directories
 */
export function removeDirectorySync(path: string, maxRetries = 3): void {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      if (existsSync(path)) {
        rmSync(path, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      }
      // Add delay after successful removal to ensure filesystem sync
      // This is critical for test isolation when multiple tests use shared directory names
      const delay = 100;
      const start = Date.now();
      while (Date.now() - start < delay) {
        // Busy wait to ensure filesystem operations complete
      }
      return;
    } catch (error: any) {
      // ENOTEMPTY or EINVAL can happen when directory is still in use
      if ((error.code === 'ENOTEMPTY' || error.code === 'EINVAL') && attempt < maxRetries - 1) {
        // Wait a bit and try again
        const delay = 100 * (attempt + 1);
        const start = Date.now();
        while (Date.now() - start < delay) {
          // Busy wait
        }
        continue;
      }
      // If it's the last attempt or a different error, log but don't throw
      console.warn(`Failed to remove ${path}:`, error.message);
      return;
    }
  }
}

/**
 * Ensure directory exists, creating it if needed
 */
export function ensureDirectorySync(path: string): void {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
  }
}

/**
 * Clean up test workspace (apps and manifests directories)
 */
export function cleanupTestWorkspace(appName: string): void {
  const appsDir = `apps/${appName}`;
  const manifestsDir = `manifests/${appName}`;

  removeDirectorySync(appsDir);
  removeDirectorySync(manifestsDir);
}

/**
 * Generate unique test app name to avoid conflicts between tests
 */
export function uniqueTestAppName(prefix: string = 'test-app'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}-${timestamp}-${random}`;
}
