// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for costlineitems
// These hooks are optional - customize as needed

import type { CostLineItem, CreateCostLineItem } from '../../generated/api/schemas/CostLineItem.js';

// Called before creating a new costlineitem
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateCostLineItem): Promise<CreateCostLineItem> {
  // Default: pass through unchanged
  return data;
}

// Called after a costlineitem is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: CostLineItem): Promise<void> {
  // Default: no side effects
}

// Called before updating a costlineitem
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<CostLineItem>): Promise<Partial<CostLineItem>> {
  // Default: pass through unchanged
  return data;
}

// Called after a costlineitem is updated
// Use this for side effects
export async function afterUpdate(entity: CostLineItem): Promise<void> {
  // Default: no side effects
}

// Called before deleting a costlineitem
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a costlineitem is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
