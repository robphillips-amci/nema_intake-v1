// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for damageassessments
// These hooks are optional - customize as needed

import type { DamageAssessment, CreateDamageAssessment } from '../../generated/api/schemas/DamageAssessment.js';

// Called before creating a new damageassessment
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDamageAssessment): Promise<CreateDamageAssessment> {
  // Default: pass through unchanged
  return data;
}

// Called after a damageassessment is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: DamageAssessment): Promise<void> {
  // Default: no side effects
}

// Called before updating a damageassessment
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<DamageAssessment>): Promise<Partial<DamageAssessment>> {
  // Default: pass through unchanged
  return data;
}

// Called after a damageassessment is updated
// Use this for side effects
export async function afterUpdate(entity: DamageAssessment): Promise<void> {
  // Default: no side effects
}

// Called before deleting a damageassessment
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a damageassessment is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
