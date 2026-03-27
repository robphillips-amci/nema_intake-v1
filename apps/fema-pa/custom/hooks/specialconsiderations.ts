// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for specialconsiderations
// These hooks are optional - customize as needed

import type { SpecialConsideration, CreateSpecialConsideration } from '../../generated/api/schemas/SpecialConsideration.js';

// Called before creating a new specialconsideration
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateSpecialConsideration): Promise<CreateSpecialConsideration> {
  // Default: pass through unchanged
  return data;
}

// Called after a specialconsideration is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: SpecialConsideration): Promise<void> {
  // Default: no side effects
}

// Called before updating a specialconsideration
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<SpecialConsideration>): Promise<Partial<SpecialConsideration>> {
  // Default: pass through unchanged
  return data;
}

// Called after a specialconsideration is updated
// Use this for side effects
export async function afterUpdate(entity: SpecialConsideration): Promise<void> {
  // Default: no side effects
}

// Called before deleting a specialconsideration
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a specialconsideration is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
