import { describe, it, expect } from 'vitest';
import {
  detectConflicts,
  getResolvedBehavior,
  buildResolutionMap,
  hasResolutionBehavior,
} from '../../../src/core/validation/conflict-detector.js';
import type { EntityManifest } from '../../../src/core/schema/manifest.js';

describe('Conflict Detection', () => {
  describe('detectConflicts', () => {
    it('detects conflict between escalation and approval', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(false);
      expect(result.unresolved_conflicts.length).toBe(1);
      expect(result.unresolved_conflicts[0].conflict.capabilities).toContain(
        'escalation'
      );
      expect(result.unresolved_conflicts[0].conflict.capabilities).toContain(
        'approval'
      );
    });

    it('detects conflict between SLA and approval', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'sla', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(false);
      expect(result.unresolved_conflicts.length).toBe(1);
    });

    it('accepts resolved conflict', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'pause_escalation_during_approval',
          },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(true);
      expect(result.resolved_conflicts.length).toBe(1);
      expect(result.resolved_conflicts[0].resolution).toBe(
        'pause_escalation_during_approval'
      );
    });

    it('rejects invalid resolution name', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'invalid_resolution_name',
          },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(false);
      expect(result.unresolved_conflicts[0].message).toContain('Invalid resolution');
    });

    it('ignores conflicts when capability is never active', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'never' },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(true);
      expect(result.unresolved_conflicts.length).toBe(0);
    });

    it('detects multiple conflicts', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
          { capability: 'sla', binding: 'always' },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(false);
      // Should have 3 conflicts: escalation+approval, sla+approval, escalation+sla
      expect(result.unresolved_conflicts.length).toBe(3);
    });

    it('warns about unused resolution declarations', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'audit', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'pause_escalation_during_approval',
          },
        ],
      };

      const result = detectConflicts(manifest);

      expect(result.valid).toBe(true);
      expect(result.warnings.length).toBe(1);
      expect(result.warnings[0]).toContain('neither capability is active');
    });
  });

  describe('getResolvedBehavior', () => {
    it('returns behavior for resolved conflict', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'pause_escalation_during_approval',
          },
        ],
      };

      const behavior = getResolvedBehavior(
        manifest,
        'escalation',
        'approval'
      );

      expect(behavior).not.toBeNull();
      expect(behavior?.escalation_pauses_on_approval).toBe(true);
    });

    it('returns null for unresolved conflict', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
      };

      const behavior = getResolvedBehavior(
        manifest,
        'escalation',
        'approval'
      );

      expect(behavior).toBeNull();
    });

    it('returns null for non-conflicting capabilities', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'audit', binding: 'always' },
          { capability: 'assignment', binding: 'always' },
        ],
      };

      const behavior = getResolvedBehavior(manifest, 'audit', 'assignment');

      expect(behavior).toBeNull();
    });
  });

  describe('buildResolutionMap', () => {
    it('builds map of resolved behaviors', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
          { capability: 'sla', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'pause_escalation_during_approval',
          },
          {
            capabilities: ['sla', 'approval'],
            resolution: 'pause_sla_during_approval',
          },
        ],
      };

      const map = buildResolutionMap(manifest);

      expect(map.size).toBe(2);
      expect(map.get('approval+escalation')).toEqual({
        escalation_pauses_on_approval: true,
      });
      expect(map.get('approval+sla')).toEqual({
        sla_pauses_on_approval: true,
      });
    });
  });

  describe('hasResolutionBehavior', () => {
    it('returns true when behavior is set', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'pause_escalation_during_approval',
          },
        ],
      };

      const hasBehavior = hasResolutionBehavior(
        manifest,
        'escalation',
        'approval',
        'escalation_pauses_on_approval'
      );

      expect(hasBehavior).toBe(true);
    });

    it('returns false when behavior is not set', () => {
      const manifest: EntityManifest = {
        entity: 'Test',
        namespace: 'test',
        fields: [{ name: 'state', type: 'string' }],
        capabilities: [
          { capability: 'escalation', binding: 'always' },
          { capability: 'approval', binding: 'always' },
        ],
        conflict_resolutions: [
          {
            capabilities: ['escalation', 'approval'],
            resolution: 'escalate_regardless',
          },
        ],
      };

      const hasBehavior = hasResolutionBehavior(
        manifest,
        'escalation',
        'approval',
        'escalation_pauses_on_approval'
      );

      expect(hasBehavior).toBe(false);
    });
  });
});
