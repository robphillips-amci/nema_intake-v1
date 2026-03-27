// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for eligibilityrules
// These hooks are optional - customize as needed

import type { EligibilityRule, CreateEligibilityRule } from '../../generated/api/schemas/EligibilityRule.js';

// Called before creating a new eligibilityrule
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateEligibilityRule): Promise<CreateEligibilityRule> {
  // Default: pass through unchanged
  return data;
}

// Called after a eligibilityrule is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: EligibilityRule): Promise<void> {
  // Default: no side effects
}

// Called before updating a eligibilityrule
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<EligibilityRule>): Promise<Partial<EligibilityRule>> {
  // Default: pass through unchanged
  return data;
}

// Called after a eligibilityrule is updated
// Use this for side effects
export async function afterUpdate(entity: EligibilityRule): Promise<void> {
  // Default: no side effects
}

// Called before deleting a eligibilityrule
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a eligibilityrule is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
