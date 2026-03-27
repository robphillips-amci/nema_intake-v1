/**
 * Executor Agent
 *
 * Deploys validated manifests using Phase 2C tools.
 *
 * ALLOWED TO:
 * - Read validated manifests
 * - Use platform tools to deploy
 * - Report results
 *
 * NOT ALLOWED TO:
 * - Modify manifests
 * - Skip validation
 * - Deploy unvalidated content
 */

import type { EntityManifest } from '../../schema/manifest.js';
import type { RequestContext } from '../../context/RequestContext.js';
import type { AppContainer } from '../../../container.js';
import type { DeploymentResult } from '../Orchestrator.js';

export class ExecutorAgent {
  constructor(
    private container: AppContainer,
    private ctx: RequestContext
  ) {}

  /**
   * Deploy a validated manifest to the platform.
   */
  async deploy(manifest: EntityManifest): Promise<DeploymentResult> {
    try {
      // Register the manifest with the loader
      await this.container.manifestLoader.register(manifest);

      // Verify it's accessible
      const loaded = await this.container.manifestLoader.load(manifest.entity);
      if (!loaded) {
        return {
          success: false,
          error: 'Manifest registration succeeded but verification failed',
        };
      }

      // In a real deployment, we would also:
      // 1. Create the database table via DDL compiler
      // 2. Apply any migrations
      // 3. Register routes dynamically
      // For now, just registering the manifest is sufficient

      return {
        success: true,
        entityName: manifest.entity,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Rollback a deployment by unregistering the manifest.
   */
  async rollback(entityName: string): Promise<void> {
    await this.container.manifestLoader.unregister(entityName);
  }

  /**
   * Verify an entity is properly deployed.
   */
  async verify(entityName: string): Promise<boolean> {
    const manifest = await this.container.manifestLoader.load(entityName);
    return manifest !== null;
  }
}
