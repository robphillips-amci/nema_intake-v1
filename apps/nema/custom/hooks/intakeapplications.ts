// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for intakeapplications
// These hooks are optional - customize as needed

import type { IntakeApplication, CreateIntakeApplication } from '../../generated/api/schemas/IntakeApplication.js';

// Called before creating a new intakeapplication
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateIntakeApplication): Promise<CreateIntakeApplication> {
  // Default: pass through unchanged
  return data;
}

// Called after a intakeapplication is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: IntakeApplication): Promise<void> {
  // Default: no side effects
}

// Called before updating a intakeapplication
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<IntakeApplication>): Promise<Partial<IntakeApplication>> {
  // Default: pass through unchanged
  return data;
}

// Called after a intakeapplication is updated
// Use this for side effects
export async function afterUpdate(entity: IntakeApplication): Promise<void> {
  // Default: no side effects
}

// Called before deleting a intakeapplication
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a intakeapplication is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
