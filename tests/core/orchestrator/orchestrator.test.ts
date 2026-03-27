import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AppOrchestrator } from '../../../src/core/orchestrator/AppOrchestrator.js';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { removeDirectorySync, ensureDirectorySync } from '../../helpers/fs-utils.js';

describe('AppOrchestrator', () => {
  const testAppDir = join(process.cwd(), 'apps', 'test-app');

  beforeEach(() => {
    removeDirectorySync(testAppDir);
  });

  afterEach(() => {
    removeDirectorySync(testAppDir);
  });

  describe('detectMode', () => {
    it('should detect init mode when app does not exist', () => {
      const orchestrator = new AppOrchestrator();
      const mode = orchestrator['detectMode']('test-app');

      expect(mode).toBe('init');
    });

    it('should detect regenerate mode when app exists', () => {
      mkdirSync(testAppDir, { recursive: true });

      const orchestrator = new AppOrchestrator();
      const mode = orchestrator['detectMode']('test-app');

      expect(mode).toBe('regenerate');
    });
  });

  describe('run', () => {
    const testAppDir = join(process.cwd(), 'apps', 'test-app');
    const testManifestsDir = join(process.cwd(), 'manifests', 'test-app');

    beforeEach(() => {
      // Clean up first to ensure fresh state
      removeDirectorySync(testAppDir);
      removeDirectorySync(testManifestsDir);

      // Then create fresh manifests directory
      ensureDirectorySync(testManifestsDir);
    });

    afterEach(() => {
      removeDirectorySync(testAppDir);
      removeDirectorySync(testManifestsDir);
    });

    it('should fail pre-flight when manifests missing', async () => {
      removeDirectorySync(testManifestsDir);

      const orchestrator = new AppOrchestrator();
      const result = await orchestrator.run({ appName: 'test-app' });

      expect(result.success).toBe(false);
      expect(result.validationResults.some(v => !v.valid)).toBe(true);
    });

    it('should detect init mode and attempt initialization', async () => {
      writeFileSync(
        join(testManifestsDir, 'Entity.json'),
        JSON.stringify({ entity: 'Entity', namespace: 'test-app', fields: [], capabilities: [] })
      );

      const orchestrator = new AppOrchestrator();
      const result = await orchestrator.run({ appName: 'test-app' });

      expect(result.mode).toBe('init');
      // Note: Will fail on runInit until we implement it, but mode detection works
    });
  });
});
