// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for services
// These hooks are optional - customize as needed

import type { Service, CreateService } from '../../generated/api/schemas/Service.js';

// Called before creating a new service
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateService): Promise<CreateService> {
  // Default: pass through unchanged
  return data;
}

// Called after a service is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Service): Promise<void> {
  // Default: no side effects
}

// Called before updating a service
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Service>): Promise<Partial<Service>> {
  // Default: pass through unchanged
  return data;
}

// Called after a service is updated
// Use this for side effects
export async function afterUpdate(entity: Service): Promise<void> {
  // Default: no side effects
}

// Called before deleting a service
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a service is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
