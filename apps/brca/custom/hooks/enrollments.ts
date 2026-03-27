// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for enrollments
// These hooks are optional - customize as needed

import type { Enrollment, CreateEnrollment } from '../../generated/api/schemas/Enrollment.js';

// Called before creating a new enrollment
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateEnrollment): Promise<CreateEnrollment> {
  // Default: pass through unchanged
  return data;
}

// Called after a enrollment is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Enrollment): Promise<void> {
  // Default: no side effects
}

// Called before updating a enrollment
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Enrollment>): Promise<Partial<Enrollment>> {
  // Default: pass through unchanged
  return data;
}

// Called after a enrollment is updated
// Use this for side effects
export async function afterUpdate(entity: Enrollment): Promise<void> {
  // Default: no side effects
}

// Called before deleting a enrollment
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a enrollment is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
