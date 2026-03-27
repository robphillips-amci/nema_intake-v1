// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for teams
// These hooks are optional - customize as needed

import type { Team, CreateTeam } from '../../generated/api/schemas/Team.js';

// Called before creating a new team
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateTeam): Promise<CreateTeam> {
  // Default: pass through unchanged
  return data;
}

// Called after a team is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Team): Promise<void> {
  // Default: no side effects
}

// Called before updating a team
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Team>): Promise<Partial<Team>> {
  // Default: pass through unchanged
  return data;
}

// Called after a team is updated
// Use this for side effects
export async function afterUpdate(entity: Team): Promise<void> {
  // Default: no side effects
}

// Called before deleting a team
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a team is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
