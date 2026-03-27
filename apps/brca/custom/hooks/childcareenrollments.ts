// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for childcareenrollments
// These hooks are optional - customize as needed

import type { ChildcareEnrollment, CreateChildcareEnrollment } from '../../generated/api/schemas/ChildcareEnrollment.js';

// Called before creating a new childcareenrollment
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateChildcareEnrollment): Promise<CreateChildcareEnrollment> {
  // Default: pass through unchanged
  return data;
}

// Called after a childcareenrollment is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: ChildcareEnrollment): Promise<void> {
  // Default: no side effects
}

// Called before updating a childcareenrollment
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<ChildcareEnrollment>): Promise<Partial<ChildcareEnrollment>> {
  // Default: pass through unchanged
  return data;
}

// Called after a childcareenrollment is updated
// Use this for side effects
export async function afterUpdate(entity: ChildcareEnrollment): Promise<void> {
  // Default: no side effects
}

// Called before deleting a childcareenrollment
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a childcareenrollment is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
