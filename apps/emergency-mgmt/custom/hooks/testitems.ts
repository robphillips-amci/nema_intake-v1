// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for testitems
// These hooks are optional - customize as needed

import type { TestItem, CreateTestItem } from '../../generated/api/schemas/TestItem.js';

// Called before creating a new testitem
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateTestItem): Promise<CreateTestItem> {
  // Default: pass through unchanged
  return data;
}

// Called after a testitem is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: TestItem): Promise<void> {
  // Default: no side effects
}

// Called before updating a testitem
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<TestItem>): Promise<Partial<TestItem>> {
  // Default: pass through unchanged
  return data;
}

// Called after a testitem is updated
// Use this for side effects
export async function afterUpdate(entity: TestItem): Promise<void> {
  // Default: no side effects
}

// Called before deleting a testitem
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a testitem is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
