// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for disasterevents
// These hooks are optional - customize as needed

import type { DisasterEvent, CreateDisasterEvent } from '../../generated/api/schemas/DisasterEvent.js';

// Called before creating a new disasterevent
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDisasterEvent): Promise<CreateDisasterEvent> {
  // Default: pass through unchanged
  return data;
}

// Called after a disasterevent is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: DisasterEvent): Promise<void> {
  // Default: no side effects
}

// Called before updating a disasterevent
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<DisasterEvent>): Promise<Partial<DisasterEvent>> {
  // Default: pass through unchanged
  return data;
}

// Called after a disasterevent is updated
// Use this for side effects
export async function afterUpdate(entity: DisasterEvent): Promise<void> {
  // Default: no side effects
}

// Called before deleting a disasterevent
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a disasterevent is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
