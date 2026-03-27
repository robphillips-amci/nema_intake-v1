// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for documents
// These hooks are optional - customize as needed

import type { Document, CreateDocument } from '../../generated/api/schemas/Document.js';

// Called before creating a new document
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateDocument): Promise<CreateDocument> {
  // Default: pass through unchanged
  return data;
}

// Called after a document is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: Document): Promise<void> {
  // Default: no side effects
}

// Called before updating a document
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<Document>): Promise<Partial<Document>> {
  // Default: pass through unchanged
  return data;
}

// Called after a document is updated
// Use this for side effects
export async function afterUpdate(entity: Document): Promise<void> {
  // Default: no side effects
}

// Called before deleting a document
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a document is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
