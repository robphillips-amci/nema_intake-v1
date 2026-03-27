// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for weatherizationprojects
// These hooks are optional - customize as needed

import type { WeatherizationProject, CreateWeatherizationProject } from '../../generated/api/schemas/WeatherizationProject.js';

// Called before creating a new weatherizationproject
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: CreateWeatherizationProject): Promise<CreateWeatherizationProject> {
  // Default: pass through unchanged
  return data;
}

// Called after a weatherizationproject is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: WeatherizationProject): Promise<void> {
  // Default: no side effects
}

// Called before updating a weatherizationproject
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<WeatherizationProject>): Promise<Partial<WeatherizationProject>> {
  // Default: pass through unchanged
  return data;
}

// Called after a weatherizationproject is updated
// Use this for side effects
export async function afterUpdate(entity: WeatherizationProject): Promise<void> {
  // Default: no side effects
}

// Called before deleting a weatherizationproject
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a weatherizationproject is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
