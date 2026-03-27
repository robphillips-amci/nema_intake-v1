// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for policies
// These hooks are optional - customize as needed

import type { Policy, CreatePolicy } from '../../generated/api/schemas/Policy.js';

// Called before creating a new policy
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreatePolicy): Promise<CreatePolicy> {
  // Default: pass through unchanged
  return data;
}

// Called after a policy is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Policy): Promise<void> {
  // Default: no side effects
}

// Called before updating a policy
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Policy>): Promise<Partial<Policy>> {
  // Default: pass through unchanged
  return data;
}

// Called after a policy is updated
// Use this for side effects
export async function afterUpdate(entity: Policy): Promise<void> {
  // Default: no side effects
}

// Called before deleting a policy
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a policy is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
