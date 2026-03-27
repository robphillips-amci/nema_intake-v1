// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for incidents
// These hooks are optional - customize as needed

import type { Incident, CreateIncident } from '../../generated/api/schemas/Incident.js';

// Called before creating a new incident
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateIncident): Promise<CreateIncident> {
  // Default: pass through unchanged
  return data;
}

// Called after a incident is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Incident): Promise<void> {
  // Default: no side effects
}

// Called before updating a incident
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Incident>): Promise<Partial<Incident>> {
  // Default: pass through unchanged
  return data;
}

// Called after a incident is updated
// Use this for side effects
export async function afterUpdate(entity: Incident): Promise<void> {
  // Default: no side effects
}

// Called before deleting a incident
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a incident is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
