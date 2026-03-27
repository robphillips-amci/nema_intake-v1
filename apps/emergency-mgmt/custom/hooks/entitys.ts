// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for entitys
// These hooks are optional - customize as needed

import type { Entity, CreateEntity } from '../../generated/api/schemas/Entity.js';

// Called before creating a new entity
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateEntity): Promise<CreateEntity> {
  // Default: pass through unchanged
  return data;
}

// Called after a entity is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Entity): Promise<void> {
  // Default: no side effects
}

// Called before updating a entity
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Entity>): Promise<Partial<Entity>> {
  // Default: pass through unchanged
  return data;
}

// Called after a entity is updated
// Use this for side effects
export async function afterUpdate(entity: Entity): Promise<void> {
  // Default: no side effects
}

// Called before deleting a entity
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a entity is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
