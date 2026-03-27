// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for programs
// These hooks are optional - customize as needed

import type { Program, CreateProgram } from '../../generated/api/schemas/Program.js';

// Called before creating a new program
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateProgram): Promise<CreateProgram> {
  // Default: pass through unchanged
  return data;
}

// Called after a program is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Program): Promise<void> {
  // Default: no side effects
}

// Called before updating a program
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Program>): Promise<Partial<Program>> {
  // Default: pass through unchanged
  return data;
}

// Called after a program is updated
// Use this for side effects
export async function afterUpdate(entity: Program): Promise<void> {
  // Default: no side effects
}

// Called before deleting a program
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a program is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
