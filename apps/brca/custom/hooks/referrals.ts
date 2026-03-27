// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for referrals
// These hooks are optional - customize as needed

import type { Referral, CreateReferral } from '../../generated/api/schemas/Referral.js';

// Called before creating a new referral
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateReferral): Promise<CreateReferral> {
  // Default: pass through unchanged
  return data;
}

// Called after a referral is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Referral): Promise<void> {
  // Default: no side effects
}

// Called before updating a referral
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Referral>): Promise<Partial<Referral>> {
  // Default: pass through unchanged
  return data;
}

// Called after a referral is updated
// Use this for side effects
export async function afterUpdate(entity: Referral): Promise<void> {
  // Default: no side effects
}

// Called before deleting a referral
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a referral is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
