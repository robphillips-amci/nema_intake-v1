import { describe, it, expect } from 'vitest';
import type { OrchestratorOptions, OrchestratorResult } from '../../../src/core/orchestrator/types.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('OrchestratorOptions', () => {
  it('should allow withIntegration flag', () => {
    const options: OrchestratorOptions = {
      appName: 'test-app',
      manifests: [],
      withIntegration: true,
    };

    expect(options.withIntegration).toBe(true);
  });

  it('should default withIntegration to false', () => {
    const options: OrchestratorOptions = {
      appName: 'test-app',
      manifests: [],
    };

    expect(options.withIntegration).toBeUndefined();
  });

  it('should allow manifests array', () => {
    const manifests: EntityManifest[] = [
      {
        entity: 'Incident',
        namespace: 'emergency-mgmt',
        version: '1.0.0',
        fields: [],
        capabilities: [],
        templates: [],
        choice_lists: [],
      },
    ];

    const options: OrchestratorOptions = {
      appName: 'test-app',
      manifests,
    };

    expect(options.manifests).toHaveLength(1);
    expect(options.manifests[0].entity).toBe('Incident');
  });
});

describe('OrchestratorResult', () => {
  it('should include integrationTestsPassed field', () => {
    const result: OrchestratorResult = {
      success: true,
      mode: 'init',
      stepsCompleted: [],
      stepsFailed: [],
      validationResults: [],
      readyToRun: true,
      testsGenerated: 42,
      testsPassed: 42,
      integrationTestsPassed: true,
    };

    expect(result.integrationTestsPassed).toBe(true);
  });

  it('should allow integrationTestsPassed to be undefined', () => {
    const result: OrchestratorResult = {
      success: true,
      mode: 'init',
      stepsCompleted: [],
      stepsFailed: [],
      validationResults: [],
      readyToRun: true,
      testsGenerated: 10,
      testsPassed: 10,
    };

    expect(result.integrationTestsPassed).toBeUndefined();
  });

  it('should include testsGenerated and testsPassed fields', () => {
    const result: OrchestratorResult = {
      success: true,
      mode: 'regenerate',
      stepsCompleted: ['generate', 'test'],
      stepsFailed: [],
      validationResults: [],
      readyToRun: true,
      testsGenerated: 100,
      testsPassed: 95,
    };

    expect(result.testsGenerated).toBe(100);
    expect(result.testsPassed).toBe(95);
  });
});
