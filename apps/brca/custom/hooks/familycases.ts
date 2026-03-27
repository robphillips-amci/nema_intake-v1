// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for familycases
// These hooks are optional - customize as needed

import type { FamilyCase, CreateFamilyCase } from '../../generated/api/schemas/FamilyCase.js';

// Called before creating a new familycase
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateFamilyCase): Promise<CreateFamilyCase> {
  // Default: pass through unchanged
  return data;
}

// Called after a familycase is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: FamilyCase): Promise<void> {
  // Default: no side effects
}

// Called before updating a familycase
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<FamilyCase>): Promise<Partial<FamilyCase>> {
  // Default: pass through unchanged
  return data;
}

// Called after a familycase is updated
// Use this for side effects
export async function afterUpdate(entity: FamilyCase): Promise<void> {
  // Default: no side effects
}

// Called before deleting a familycase
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a familycase is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
