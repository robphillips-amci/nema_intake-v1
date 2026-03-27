import { describe, it, expect } from 'vitest';
import {
  ConcurrencyError,
  RecordNotFoundError,
  ValidationError,
  StateTransitionError,
  AuthorizationError,
} from '../../../src/core/errors/ConcurrencyError.js';

describe('ConcurrencyError', () => {
  it('creates error with correct properties', () => {
    const error = new ConcurrencyError('record-123', 1, 3);

    expect(error.name).toBe('ConcurrencyError');
    expect(error.code).toBe('CONCURRENCY_ERROR');
    expect(error.recordId).toBe('record-123');
    expect(error.expectedVersion).toBe(1);
    expect(error.actualVersion).toBe(3);
  });

  it('has descriptive message', () => {
    const error = new ConcurrencyError('record-123', 1, 3);

    expect(error.message).toContain('record-123');
    expect(error.message).toContain('modified by another process');
    expect(error.message).toContain('Expected version 1');
    expect(error.message).toContain('found 3');
  });

  it('is instanceof Error', () => {
    const error = new ConcurrencyError('record-123', 1, 3);
    expect(error).toBeInstanceOf(Error);
  });
});

describe('RecordNotFoundError', () => {
  it('creates error with correct properties', () => {
    const error = new RecordNotFoundError('record-123', 'ResourceRequest');

    expect(error.name).toBe('RecordNotFoundError');
    expect(error.code).toBe('NOT_FOUND');
    expect(error.recordId).toBe('record-123');
    expect(error.entity).toBe('ResourceRequest');
  });

  it('has descriptive message', () => {
    const error = new RecordNotFoundError('record-123', 'ResourceRequest');

    expect(error.message).toContain('record-123');
    expect(error.message).toContain('not found');
    expect(error.message).toContain('ResourceRequest');
  });
});

describe('ValidationError', () => {
  it('creates error with correct properties', () => {
    const error = new ValidationError('email', 'invalid_format');

    expect(error.name).toBe('ValidationError');
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.field).toBe('email');
    expect(error.constraint).toBe('invalid_format');
  });

  it('has auto-generated message', () => {
    const error = new ValidationError('email', 'invalid_format');
    expect(error.message).toContain('email');
    expect(error.message).toContain('invalid_format');
  });

  it('accepts custom message', () => {
    const error = new ValidationError('email', 'invalid_format', 'Email must be valid');
    expect(error.message).toBe('Email must be valid');
  });
});

describe('StateTransitionError', () => {
  it('creates error with correct properties', () => {
    const error = new StateTransitionError('draft', 'closed');

    expect(error.name).toBe('StateTransitionError');
    expect(error.code).toBe('INVALID_TRANSITION');
    expect(error.fromState).toBe('draft');
    expect(error.toState).toBe('closed');
  });

  it('has descriptive message without reason', () => {
    const error = new StateTransitionError('draft', 'closed');
    expect(error.message).toContain("from 'draft' to 'closed'");
  });

  it('includes reason in message when provided', () => {
    const error = new StateTransitionError('draft', 'closed', 'requires approval');
    expect(error.message).toContain('requires approval');
  });
});

describe('AuthorizationError', () => {
  it('creates error with correct properties', () => {
    const error = new AuthorizationError('delete', 'ResourceRequest');

    expect(error.name).toBe('AuthorizationError');
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.action).toBe('delete');
    expect(error.resource).toBe('ResourceRequest');
  });

  it('has descriptive message without reason', () => {
    const error = new AuthorizationError('delete', 'ResourceRequest');
    expect(error.message).toContain('delete');
    expect(error.message).toContain('ResourceRequest');
  });

  it('includes reason in message when provided', () => {
    const error = new AuthorizationError('delete', 'ResourceRequest', 'admin role required');
    expect(error.message).toContain('admin role required');
  });
});
