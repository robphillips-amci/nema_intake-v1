/**
 * Capability Activation Scenario Tests
 *
 * This is the key test scenario from the kickoff document that proves
 * the core architecture works correctly.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { evaluateCapabilities } from '../../src/core/engine/evaluator.js';
import { executeCapabilities } from '../../src/core/engine/executor.js';
import { loadManifestFromFile } from '../../src/core/engine/manifest-loader.js';
import {
  clearCapabilities,
  initializeCapabilities,
} from '../../src/core/capabilities/index.js';
import type { EntityManifest } from '../../src/core/schema/manifest.js';

describe('Capability Activation', () => {
  // The manifest from the kickoff document
  const manifest: EntityManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
      { capability: 'assignment', binding: 'always' },
      {
        capability: 'escalation',
        binding: 'conditional',
        when: { field: 'urgency', operator: '==', value: 'immediate' },
        config: { threshold_minutes: 15 },
      },
    ],
  };

  beforeEach(() => {
    clearCapabilities();
    initializeCapabilities(); // Registers auditable, assignable, escalation_capable
  });

  it('activates always-on capabilities', () => {
    const result = evaluateCapabilities({
      manifest,
      recordData: { urgency: 'routine' },
    });

    expect(result.activeCapabilities).toContain('audit');
    expect(result.activeCapabilities).toContain('assignment');
  });

  it('skips conditional capability when condition not met', () => {
    const result = evaluateCapabilities({
      manifest,
      recordData: { urgency: 'routine' },
    });

    expect(result.activeCapabilities).not.toContain('escalation');
    expect(result.skippedCapabilities).toContainEqual({
      name: 'escalation',
      reason: expect.stringContaining('condition not met'),
      condition: expect.objectContaining({
        expression: expect.stringContaining('urgency'),
        result: false,
      }),
    });
  });

  it('activates conditional capability when condition met', () => {
    const result = evaluateCapabilities({
      manifest,
      recordData: { urgency: 'immediate' },
    });

    expect(result.activeCapabilities).toContain('escalation');
  });

  it('generates trace entries for all evaluations', () => {
    const result = evaluateCapabilities({
      manifest,
      recordData: { urgency: 'immediate' },
    });

    expect(result.trace).toHaveLength(3);

    const escalationTrace = result.trace.find((t) => t.capability === 'escalation');
    expect(escalationTrace).toMatchObject({
      type: 'capability_activated',
      condition: {
        expression: expect.stringContaining('urgency'),
        result: true,
      },
    });
  });
});

describe('Full Execution Flow', () => {
  const manifest: EntityManifest = {
    entity: 'ResourceRequest',
    namespace: 'emergency_management',
    fields: [
      { name: 'title', type: 'string', required: true },
      { name: 'urgency', type: 'enum', values: ['routine', 'urgent', 'immediate'] },
    ],
    capabilities: [
      { capability: 'audit', binding: 'always' },
    ],
    lifecycle: {
      states: ['draft', 'submitted', 'assigned', 'in_progress', 'fulfilled', 'closed'],
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'submitted', requires: ['title'] },
        { from: 'submitted', to: 'assigned', on: 'assignment_made' },
      ],
    },
  };

  beforeEach(() => {
    clearCapabilities();
    initializeCapabilities();
  });

  it('executes create with audit fields populated', () => {
    const result = executeCapabilities({
      manifest,
      recordId: 'test-record-1',
      recordData: { title: 'Test Request', urgency: 'routine' },
      event: 'create',
      user: { id: 'user-123', roles: ['operator'] },
    });

    expect(result.success).toBe(true);
    expect(result.modifications.created_at).toBeInstanceOf(Date);
    expect(result.modifications.created_by).toBe('user-123');
    expect(result.modifications.updated_at).toBeInstanceOf(Date);
    expect(result.modifications.updated_by).toBe('user-123');
  });

  it('generates complete execution trace', () => {
    const result = executeCapabilities({
      manifest,
      recordId: 'test-record-2',
      recordData: { title: 'Test Request', urgency: 'routine' },
      event: 'create',
      user: { id: 'user-123', roles: ['operator'] },
    });

    expect(result.trace.id).toBeDefined();
    expect(result.trace.recordId).toBe('test-record-2');
    expect(result.trace.entityName).toBe('ResourceRequest');
    expect(result.trace.event).toBe('create');
    expect(result.trace.entries.length).toBeGreaterThan(0);
    expect(result.trace.summary).toContain('create');
  });

  it('trace can answer "why was escalation skipped?"', () => {
    const manifestWithEscalation: EntityManifest = {
      ...manifest,
      capabilities: [
        { capability: 'audit', binding: 'always' },
        {
          capability: 'escalation',
          binding: 'conditional',
          when: { field: 'urgency', operator: '==', value: 'immediate' },
        },
      ],
    };

    const result = executeCapabilities({
      manifest: manifestWithEscalation,
      recordId: 'test-record-3',
      recordData: { title: 'Test Request', urgency: 'routine' }, // Not immediate!
      event: 'create',
    });

    // Find the escalation trace entry
    const escalationEntry = result.trace.entries.find(
      (e) => e.capability === 'escalation' && e.type === 'capability_skipped'
    );

    expect(escalationEntry).toBeDefined();
    expect(escalationEntry?.detail).toContain('condition not met');
    expect(escalationEntry?.condition).toMatchObject({
      expression: expect.stringContaining('urgency'),
      values: { urgency: 'routine' },
      result: false,
    });
  });
});

describe('Manifest Loading', () => {
  it('loads manifest from YAML file', () => {
    const result = loadManifestFromFile('manifests/resource-request.yaml');

    expect(result.success).toBe(true);
    expect(result.manifest).toBeDefined();
    expect(result.manifest?.entity).toBe('ResourceRequest');
    expect(result.manifest?.namespace).toBe('emergency_management');
    expect(result.manifest?.capabilities.length).toBeGreaterThan(0);
  });

  it('validates manifest structure', () => {
    const result = loadManifestFromFile('manifests/resource-request.yaml');

    expect(result.manifest?.fields).toContainEqual(
      expect.objectContaining({ name: 'title', type: 'string', required: true })
    );
    expect(result.manifest?.capabilities).toContainEqual(
      expect.objectContaining({ capability: 'audit', binding: 'always' })
    );
  });
});
