// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for households
// These hooks are optional - customize as needed

import type { Household, CreateHousehold } from '../../generated/api/schemas/Household.js';

// Called before creating a new household
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateHousehold): Promise<CreateHousehold> {
  // Default: pass through unchanged
  return data;
}

// Called after a household is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Household): Promise<void> {
  // Default: no side effects
}

// Called before updating a household
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Household>): Promise<Partial<Household>> {
  // Default: pass through unchanged
  return data;
}

// Called after a household is updated
// Use this for side effects
export async function afterUpdate(entity: Household): Promise<void> {
  // Default: no side effects
}

// Called before deleting a household
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a household is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
