import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerCapability,
  getCapability,
  hasCapability,
  listCapabilities,
  clearCapabilities,
  executeCapabilityHook,
} from '../../../src/core/capabilities/registry.js';
import type { CapabilityHandler, ExecutionContext } from '../../../src/core/schema/capability.js';

describe('Capability Registry', () => {
  // Create a mock capability handler for testing
  const mockHandler: CapabilityHandler = {
    contract: {
      name: 'mock_capability',
      version: '1.0.0',
      description: 'A mock capability for testing',
      requires: { fields: [] },
      provides: {
        fields: [],
        behaviors: ['mock_behavior'],
        actions: ['mock_action'],
      },
    },
    onRecordCreate: (context) => ({
      success: true,
      modifications: { mock_field: 'created' },
    }),
    onRecordUpdate: (context, changes) => ({
      success: true,
      modifications: { mock_field: 'updated' },
    }),
  };

  const baseContext: ExecutionContext = {
    recordId: 'test-123',
    entityName: 'TestEntity',
    namespace: 'test',
    record: {},
    timestamp: new Date(),
    event: 'create',
    config: {},
  };

  beforeEach(() => {
    clearCapabilities();
  });

  describe('registerCapability', () => {
    it('registers a capability', () => {
      registerCapability(mockHandler);
      expect(hasCapability('mock_capability')).toBe(true);
    });

    it('throws when registering duplicate capability', () => {
      registerCapability(mockHandler);
      expect(() => registerCapability(mockHandler)).toThrow(
        "Capability 'mock_capability' is already registered"
      );
    });
  });

  describe('getCapability', () => {
    it('returns registered capability', () => {
      registerCapability(mockHandler);
      const handler = getCapability('mock_capability');
      expect(handler).toBe(mockHandler);
    });

    it('returns undefined for unregistered capability', () => {
      const handler = getCapability('nonexistent');
      expect(handler).toBeUndefined();
    });
  });

  describe('hasCapability', () => {
    it('returns true for registered capability', () => {
      registerCapability(mockHandler);
      expect(hasCapability('mock_capability')).toBe(true);
    });

    it('returns false for unregistered capability', () => {
      expect(hasCapability('nonexistent')).toBe(false);
    });
  });

  describe('listCapabilities', () => {
    it('returns empty array when no capabilities registered', () => {
      const capabilities = listCapabilities();
      expect(capabilities).toHaveLength(0);
    });

    it('returns all registered capability contracts', () => {
      registerCapability(mockHandler);

      const anotherHandler: CapabilityHandler = {
        contract: {
          name: 'another_capability',
          version: '1.0.0',
          description: 'Another capability',
          requires: { fields: [] },
          provides: { fields: [], behaviors: [], actions: [] },
        },
      };
      registerCapability(anotherHandler);

      const capabilities = listCapabilities();
      expect(capabilities).toHaveLength(2);
      expect(capabilities.map((c) => c.name)).toContain('mock_capability');
      expect(capabilities.map((c) => c.name)).toContain('another_capability');
    });
  });

  describe('executeCapabilityHook', () => {
    beforeEach(() => {
      registerCapability(mockHandler);
    });

    it('executes create hook', () => {
      const output = executeCapabilityHook({
        capabilityName: 'mock_capability',
        context: baseContext,
        hook: 'create',
      });

      expect(output.result.success).toBe(true);
      expect(output.result.modifications?.mock_field).toBe('created');
      expect(output.traceEntries).toHaveLength(1);
      expect(output.traceEntries[0].type).toBe('action_executed');
    });

    it('executes update hook with changes', () => {
      const output = executeCapabilityHook({
        capabilityName: 'mock_capability',
        context: baseContext,
        hook: 'update',
        changes: [{ field: 'title', oldValue: 'old', newValue: 'new' }],
      });

      expect(output.result.success).toBe(true);
      expect(output.result.modifications?.mock_field).toBe('updated');
    });

    it('returns success for hooks not implemented', () => {
      const output = executeCapabilityHook({
        capabilityName: 'mock_capability',
        context: baseContext,
        hook: 'delete',
      });

      expect(output.result.success).toBe(true);
      expect(output.traceEntries).toHaveLength(0);
    });

    it('returns error for unregistered capability', () => {
      const output = executeCapabilityHook({
        capabilityName: 'nonexistent',
        context: baseContext,
        hook: 'create',
      });

      expect(output.result.success).toBe(false);
      expect(output.result.errors).toContain("Capability 'nonexistent' not found");
      expect(output.traceEntries[0].type).toBe('action_failed');
    });

    it('handles capability throwing an error', () => {
      const throwingHandler: CapabilityHandler = {
        contract: {
          name: 'throwing_capability',
          version: '1.0.0',
          description: 'Throws errors',
          requires: { fields: [] },
          provides: { fields: [], behaviors: [], actions: [] },
        },
        onRecordCreate: () => {
          throw new Error('Something went wrong');
        },
      };
      registerCapability(throwingHandler);

      const output = executeCapabilityHook({
        capabilityName: 'throwing_capability',
        context: baseContext,
        hook: 'create',
      });

      expect(output.result.success).toBe(false);
      expect(output.result.errors).toContain('Something went wrong');
      expect(output.traceEntries[0].type).toBe('action_failed');
    });
  });
});
