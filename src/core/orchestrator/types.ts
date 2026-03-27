import type { EntityManifest } from '../schema/manifest.js';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface OrchestratorOptions {
  appName: string;
  manifests?: EntityManifest[];
  withTests?: boolean;
  withIntegration?: boolean;
}

export type OrchestratorMode = 'init' | 'regenerate';

export interface OrchestratorResult {
  success: boolean;
  mode: OrchestratorMode;
  stepsCompleted: string[];
  stepsFailed: string[];
  validationResults: ValidationResult[];
  readyToRun: boolean;
  testsGenerated?: number;
  testsPassed?: number;
  integrationTestsPassed?: boolean;
}
