// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for applications
// These hooks are optional - customize as needed

import type { Application, CreateApplication } from '../../generated/api/schemas/Application.js';

// Called before creating a new application
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateApplication): Promise<CreateApplication> {
  // Default: pass through unchanged
  return data;
}

// Called after a application is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Application): Promise<void> {
  // Default: no side effects
}

// Called before updating a application
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Application>): Promise<Partial<Application>> {
  // Default: pass through unchanged
  return data;
}

// Called after a application is updated
// Use this for side effects
export async function afterUpdate(entity: Application): Promise<void> {
  // Default: no side effects
}

// Called before deleting a application
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a application is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
