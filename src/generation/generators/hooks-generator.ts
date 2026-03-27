import type { EntityManifest } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';

export class HooksGenerator {
  constructor(private manifests: EntityManifest[]) {}

  generate(): Record<string, string> {
    const hooks: Record<string, string> = {};

    for (const manifest of this.manifests) {
      const entityPlural = `${pluralize(manifest.entity.toLowerCase())}`;
      hooks[`${entityPlural}.ts`] = this.generateHookFile(manifest);
    }

    return hooks;
  }

  private generateHookFile(manifest: EntityManifest): string {
    const entityName = manifest.entity;
    const entityPlural = `${pluralize(entityName.toLowerCase())}`;

    return `// ✅ GENERATED ONCE - You own this file
// Lifecycle hooks for ${entityPlural}
// These hooks are optional - customize as needed

import type { ${entityName}, Create${entityName} } from '../../generated/api/schemas/${entityName}.js';

// Called before creating a new ${entityName.toLowerCase()}
// Use this to validate, transform, or enrich data before persistence
export async function beforeCreate(data: Create${entityName}): Promise<Create${entityName}> {
  // Default: pass through unchanged
  return data;
}

// Called after a ${entityName.toLowerCase()} is created
// Use this for side effects like notifications, logging, or triggering workflows
export async function afterCreate(entity: ${entityName}): Promise<void> {
  // Default: no side effects
}

// Called before updating a ${entityName.toLowerCase()}
// Use this to validate or transform update data
export async function beforeUpdate(id: string, data: Partial<${entityName}>): Promise<Partial<${entityName}>> {
  // Default: pass through unchanged
  return data;
}

// Called after a ${entityName.toLowerCase()} is updated
// Use this for side effects
export async function afterUpdate(entity: ${entityName}): Promise<void> {
  // Default: no side effects
}

// Called before deleting a ${entityName.toLowerCase()}
// Use this to validate deletion or prevent it based on business rules
export async function beforeDelete(id: string): Promise<void> {
  // Default: allow deletion
}

// Called after a ${entityName.toLowerCase()} is deleted
// Use this for cleanup or cascading operations
export async function afterDelete(id: string): Promise<void> {
  // Default: no cleanup
}
`;
  }
}
