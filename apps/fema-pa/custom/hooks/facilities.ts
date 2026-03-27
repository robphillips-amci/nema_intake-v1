// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for facilities
// These hooks are optional - customize as needed

import type { Facility, CreateFacility } from '../../generated/api/schemas/Facility.js';

// Called before creating a new facility
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateFacility): Promise<CreateFacility> {
  // Default: pass through unchanged
  return data;
}

// Called after a facility is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Facility): Promise<void> {
  // Default: no side effects
}

// Called before updating a facility
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Facility>): Promise<Partial<Facility>> {
  // Default: pass through unchanged
  return data;
}

// Called after a facility is updated
// Use this for side effects
export async function afterUpdate(entity: Facility): Promise<void> {
  // Default: no side effects
}

// Called before deleting a facility
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a facility is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
