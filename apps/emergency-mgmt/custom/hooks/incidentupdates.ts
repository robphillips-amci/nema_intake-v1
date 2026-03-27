// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for incidentupdates
// These hooks are optional - customize as needed

import type { IncidentUpdate, CreateIncidentUpdate } from '../../generated/api/schemas/IncidentUpdate.js';

// Called before creating a new incidentupdate
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateIncidentUpdate): Promise<CreateIncidentUpdate> {
  // Default: pass through unchanged
  return data;
}

// Called after a incidentupdate is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: IncidentUpdate): Promise<void> {
  // Default: no side effects
}

// Called before updating a incidentupdate
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<IncidentUpdate>): Promise<Partial<IncidentUpdate>> {
  // Default: pass through unchanged
  return data;
}

// Called after a incidentupdate is updated
// Use this for side effects
export async function afterUpdate(entity: IncidentUpdate): Promise<void> {
  // Default: no side effects
}

// Called before deleting a incidentupdate
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a incidentupdate is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
