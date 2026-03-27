// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for equipment
// These hooks are optional - customize as needed

import type { Equipment, CreateEquipment } from '../../generated/api/schemas/Equipment.js';

// Called before creating a new equipment
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateEquipment): Promise<CreateEquipment> {
  // Default: pass through unchanged
  return data;
}

// Called after a equipment is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Equipment): Promise<void> {
  // Default: no side effects
}

// Called before updating a equipment
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Equipment>): Promise<Partial<Equipment>> {
  // Default: pass through unchanged
  return data;
}

// Called after a equipment is updated
// Use this for side effects
export async function afterUpdate(entity: Equipment): Promise<void> {
  // Default: no side effects
}

// Called before deleting a equipment
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a equipment is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
