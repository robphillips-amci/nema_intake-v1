// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for testentitys
// These hooks are optional - customize as needed

import type { TestEntity, CreateTestEntity } from '../../generated/api/schemas/TestEntity.js';

// Called before creating a new testentity
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateTestEntity): Promise<CreateTestEntity> {
  // Default: pass through unchanged
  return data;
}

// Called after a testentity is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: TestEntity): Promise<void> {
  // Default: no side effects
}

// Called before updating a testentity
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<TestEntity>): Promise<Partial<TestEntity>> {
  // Default: pass through unchanged
  return data;
}

// Called after a testentity is updated
// Use this for side effects
export async function afterUpdate(entity: TestEntity): Promise<void> {
  // Default: no side effects
}

// Called before deleting a testentity
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a testentity is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
