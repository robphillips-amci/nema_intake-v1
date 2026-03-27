// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for survivors
// These hooks are optional - customize as needed

import type { Survivor, CreateSurvivor } from '../../generated/api/schemas/Survivor.js';

// Called before creating a new survivor
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateSurvivor): Promise<CreateSurvivor> {
  // Default: pass through unchanged
  return data;
}

// Called after a survivor is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Survivor): Promise<void> {
  // Default: no side effects
}

// Called before updating a survivor
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Survivor>): Promise<Partial<Survivor>> {
  // Default: pass through unchanged
  return data;
}

// Called after a survivor is updated
// Use this for side effects
export async function afterUpdate(entity: Survivor): Promise<void> {
  // Default: no side effects
}

// Called before deleting a survivor
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a survivor is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
