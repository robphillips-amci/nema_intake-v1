// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for tasks
// These hooks are optional - customize as needed

import type { Task, CreateTask } from '../../generated/api/schemas/Task.js';

// Called before creating a new task
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateTask): Promise<CreateTask> {
  // Default: pass through unchanged
  return data;
}

// Called after a task is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Task): Promise<void> {
  // Default: no side effects
}

// Called before updating a task
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Task>): Promise<Partial<Task>> {
  // Default: pass through unchanged
  return data;
}

// Called after a task is updated
// Use this for side effects
export async function afterUpdate(entity: Task): Promise<void> {
  // Default: no side effects
}

// Called before deleting a task
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a task is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
