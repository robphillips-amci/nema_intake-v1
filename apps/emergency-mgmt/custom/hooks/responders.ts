// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for responders
// These hooks are optional - customize as needed

import type { Responder, CreateResponder } from '../../generated/api/schemas/Responder.js';

// Called before creating a new responder
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateResponder): Promise<CreateResponder> {
  // Default: pass through unchanged
  return data;
}

// Called after a responder is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Responder): Promise<void> {
  // Default: no side effects
}

// Called before updating a responder
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Responder>): Promise<Partial<Responder>> {
  // Default: pass through unchanged
  return data;
}

// Called after a responder is updated
// Use this for side effects
export async function afterUpdate(entity: Responder): Promise<void> {
  // Default: no side effects
}

// Called before deleting a responder
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a responder is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
