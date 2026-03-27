// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for resources
// These hooks are optional - customize as needed

import type { Resource, CreateResource } from '../../generated/api/schemas/Resource.js';

// Called before creating a new resource
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateResource): Promise<CreateResource> {
  // Default: pass through unchanged
  return data;
}

// Called after a resource is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Resource): Promise<void> {
  // Default: no side effects
}

// Called before updating a resource
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Resource>): Promise<Partial<Resource>> {
  // Default: pass through unchanged
  return data;
}

// Called after a resource is updated
// Use this for side effects
export async function afterUpdate(entity: Resource): Promise<void> {
  // Default: no side effects
}

// Called before deleting a resource
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a resource is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
