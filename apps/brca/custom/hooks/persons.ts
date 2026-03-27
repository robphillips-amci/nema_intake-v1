// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for persons
// These hooks are optional - customize as needed

import type { Person, CreatePerson } from '../../generated/api/schemas/Person.js';

// Called before creating a new person
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreatePerson): Promise<CreatePerson> {
  // Default: pass through unchanged
  return data;
}

// Called after a person is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Person): Promise<void> {
  // Default: no side effects
}

// Called before updating a person
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Person>): Promise<Partial<Person>> {
  // Default: pass through unchanged
  return data;
}

// Called after a person is updated
// Use this for side effects
export async function afterUpdate(entity: Person): Promise<void> {
  // Default: no side effects
}

// Called before deleting a person
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a person is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
