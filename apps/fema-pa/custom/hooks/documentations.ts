// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for documentations
// These hooks are optional - customize as needed

import type { Documentation, CreateDocumentation } from '../../generated/api/schemas/Documentation.js';

// Called before creating a new documentation
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDocumentation): Promise<CreateDocumentation> {
  // Default: pass through unchanged
  return data;
}

// Called after a documentation is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Documentation): Promise<void> {
  // Default: no side effects
}

// Called before updating a documentation
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Documentation>): Promise<Partial<Documentation>> {
  // Default: pass through unchanged
  return data;
}

// Called after a documentation is updated
// Use this for side effects
export async function afterUpdate(entity: Documentation): Promise<void> {
  // Default: no side effects
}

// Called before deleting a documentation
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a documentation is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
