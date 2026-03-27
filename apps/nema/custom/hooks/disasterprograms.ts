// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for disasterprograms
// These hooks are optional - customize as needed

import type { DisasterProgram, CreateDisasterProgram } from '../../generated/api/schemas/DisasterProgram.js';

// Called before creating a new disasterprogram
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDisasterProgram): Promise<CreateDisasterProgram> {
  // Default: pass through unchanged
  return data;
}

// Called after a disasterprogram is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: DisasterProgram): Promise<void> {
  // Default: no side effects
}

// Called before updating a disasterprogram
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<DisasterProgram>): Promise<Partial<DisasterProgram>> {
  // Default: pass through unchanged
  return data;
}

// Called after a disasterprogram is updated
// Use this for side effects
export async function afterUpdate(entity: DisasterProgram): Promise<void> {
  // Default: no side effects
}

// Called before deleting a disasterprogram
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a disasterprogram is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
