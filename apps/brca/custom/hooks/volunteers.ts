// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for volunteers
// These hooks are optional - customize as needed

import type { Volunteer, CreateVolunteer } from '../../generated/api/schemas/Volunteer.js';

// Called before creating a new volunteer
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateVolunteer): Promise<CreateVolunteer> {
  // Default: pass through unchanged
  return data;
}

// Called after a volunteer is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Volunteer): Promise<void> {
  // Default: no side effects
}

// Called before updating a volunteer
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Volunteer>): Promise<Partial<Volunteer>> {
  // Default: pass through unchanged
  return data;
}

// Called after a volunteer is updated
// Use this for side effects
export async function afterUpdate(entity: Volunteer): Promise<void> {
  // Default: no side effects
}

// Called before deleting a volunteer
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a volunteer is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
