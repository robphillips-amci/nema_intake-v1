// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for assistances
// These hooks are optional - customize as needed

import type { Assistance, CreateAssistance } from '../../generated/api/schemas/Assistance.js';

// Called before creating a new assistance
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateAssistance): Promise<CreateAssistance> {
  // Default: pass through unchanged
  return data;
}

// Called after a assistance is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Assistance): Promise<void> {
  // Default: no side effects
}

// Called before updating a assistance
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Assistance>): Promise<Partial<Assistance>> {
  // Default: pass through unchanged
  return data;
}

// Called after a assistance is updated
// Use this for side effects
export async function afterUpdate(entity: Assistance): Promise<void> {
  // Default: no side effects
}

// Called before deleting a assistance
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a assistance is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
