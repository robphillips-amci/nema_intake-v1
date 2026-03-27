// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for projectworksheets
// These hooks are optional - customize as needed

import type { ProjectWorksheet, CreateProjectWorksheet } from '../../generated/api/schemas/ProjectWorksheet.js';

// Called before creating a new projectworksheet
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateProjectWorksheet): Promise<CreateProjectWorksheet> {
  // Default: pass through unchanged
  return data;
}

// Called after a projectworksheet is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: ProjectWorksheet): Promise<void> {
  // Default: no side effects
}

// Called before updating a projectworksheet
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<ProjectWorksheet>): Promise<Partial<ProjectWorksheet>> {
  // Default: pass through unchanged
  return data;
}

// Called after a projectworksheet is updated
// Use this for side effects
export async function afterUpdate(entity: ProjectWorksheet): Promise<void> {
  // Default: no side effects
}

// Called before deleting a projectworksheet
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a projectworksheet is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
