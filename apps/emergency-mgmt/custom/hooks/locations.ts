// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for locations
// These hooks are optional - customize as needed

import type { Location, CreateLocation } from '../../generated/api/schemas/Location.js';

// Called before creating a new location
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateLocation): Promise<CreateLocation> {
  // Default: pass through unchanged
  return data;
}

// Called after a location is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Location): Promise<void> {
  // Default: no side effects
}

// Called before updating a location
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Location>): Promise<Partial<Location>> {
  // Default: pass through unchanged
  return data;
}

// Called after a location is updated
// Use this for side effects
export async function afterUpdate(entity: Location): Promise<void> {
  // Default: no side effects
}

// Called before deleting a location
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a location is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
