// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for documentversions
// These hooks are optional - customize as needed

import type { DocumentVersion, CreateDocumentVersion } from '../../generated/api/schemas/DocumentVersion.js';

// Called before creating a new documentversion
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDocumentVersion): Promise<CreateDocumentVersion> {
  // Default: pass through unchanged
  return data;
}

// Called after a documentversion is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: DocumentVersion): Promise<void> {
  // Default: no side effects
}

// Called before updating a documentversion
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<DocumentVersion>): Promise<Partial<DocumentVersion>> {
  // Default: pass through unchanged
  return data;
}

// Called after a documentversion is updated
// Use this for side effects
export async function afterUpdate(entity: DocumentVersion): Promise<void> {
  // Default: no side effects
}

// Called before deleting a documentversion
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a documentversion is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
