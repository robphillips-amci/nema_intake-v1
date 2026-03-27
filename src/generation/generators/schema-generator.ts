import type { EntityManifest } from '../../core/schema/manifest.js';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class SchemaGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  private generateEntitySchema(manifest: EntityManifest): string {
    // Main schema fields - accepts Date objects from database
    const mainFields = manifest.fields.map(field => {
      let zodType: string;

      if (field.type === 'enum' && field.values) {
        const enumValues = field.values.map(v => `'${v}'`).join(', ');
        zodType = `z.enum([${enumValues}])`;
      } else if (field.type === 'array' && field.items) {
        const itemType = this.getZodType(field.items.type, true);
        zodType = `z.array(${itemType})`;
      } else {
        zodType = this.getZodType(field.type, true); // true = for DB output
      }

      // Special handling for nullable UUID fields
      const isUuidType = field.type === 'reference' || field.type === 'user_reference';
      const isRequired = field.required
        ? zodType
        : isUuidType
          ? `z.union([z.null(), z.string().uuid()]).optional()`
          : `${zodType}.nullish()`;
      return `  ${field.name}: ${isRequired}`;
    }).join(',\n');

    // Create/Update schema fields - expects strings from JSON
    const inputFields = manifest.fields.map(field => {
      let zodType: string;

      if (field.type === 'enum' && field.values) {
        const enumValues = field.values.map(v => `'${v}'`).join(', ');
        zodType = `z.enum([${enumValues}])`;
      } else if (field.type === 'array' && field.items) {
        const itemType = this.getZodType(field.items.type, false);
        zodType = `z.array(${itemType})`;
      } else {
        zodType = this.getZodType(field.type, false); // false = for JSON input
      }

      // Special handling for nullable UUID fields
      const isUuidType = field.type === 'reference' || field.type === 'user_reference';
      const isRequired = field.required
        ? zodType
        : isUuidType
          ? `z.union([z.null(), z.string().uuid()]).optional()`
          : `${zodType}.nullish()`;
      return `  ${field.name}: ${isRequired}`;
    }).join(',\n');

    // Add audit fields if entity has audit capability
    const hasAudit = manifest.capabilities?.some(c => c.capability === 'audit');
    const auditFields = hasAudit ? `,\n  created_by: z.union([z.null(), z.string().uuid()]).optional(),\n  updated_by: z.union([z.null(), z.string().uuid()]).optional()` : '';

    // Add system fields (always present)
    const systemFields = `,\n  id: z.string().uuid(),\n  created_at: z.coerce.date(),\n  updated_at: z.coerce.date(),\n  deleted_at: z.coerce.date().nullish(),\n  version: z.number().int()`;

    // Add lifecycle state field if entity has lifecycle
    const lifecycleField = manifest.lifecycle ? `,\n  state: z.string()` : '';

    // Add capability fields
    let capabilityFields = '';

    // Assignment capability fields
    const hasAssignment = manifest.capabilities?.some(c => c.capability === 'assignment');
    if (hasAssignment) {
      capabilityFields += `,\n  assigned_to: z.union([z.null(), z.string().uuid()]).optional(),\n  assigned_at: z.union([z.null(), z.coerce.date()]).optional(),\n  assigned_by: z.union([z.null(), z.string().uuid()]).optional()`;
    }

    // Escalation capability fields
    const hasEscalation = manifest.capabilities?.some(c => c.capability === 'escalation');
    if (hasEscalation) {
      capabilityFields += `,\n  escalated_to: z.union([z.null(), z.string().uuid()]).optional(),\n  escalated_at: z.union([z.null(), z.coerce.date()]).optional(),\n  escalation_reason: z.union([z.null(), z.string()]).optional()`;
    }

    // SLA capability fields
    const hasSLA = manifest.capabilities?.some(c => c.capability === 'sla');
    if (hasSLA) {
      capabilityFields += `,\n  sla_target_at: z.coerce.date().nullish(),\n  sla_breached_at: z.coerce.date().nullish()`;
    }

    return `
// Full schema with all database fields
export const ${manifest.entity}Schema = z.object({
${mainFields}${auditFields}${systemFields}${lifecycleField}${capabilityFields}
});

// Input schema for create operations (excludes system-generated fields)
export const Create${manifest.entity}Schema = z.object({
${inputFields}${auditFields}
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const Update${manifest.entity}Schema = z.object({
${inputFields}${auditFields}${lifecycleField}${capabilityFields},
  version: z.number().int().optional()
}).partial();

export type ${manifest.entity} = z.infer<typeof ${manifest.entity}Schema>;
export type Create${manifest.entity} = z.infer<typeof Create${manifest.entity}Schema>;
export type Update${manifest.entity} = z.infer<typeof Update${manifest.entity}Schema>;
`;
  }

  private getZodType(fieldType: string, forDbOutput: boolean = false): string {
    // For date/timestamp fields, DB returns Date objects but JSON input is strings
    if (forDbOutput) {
      const dbTypeMap: Record<string, string> = {
        string: 'z.string()',
        text: 'z.string()',
        number: 'z.number()',
        integer: 'z.number().int()',
        boolean: 'z.boolean()',
        date: 'z.coerce.date()',        // DB returns Date object
        datetime: 'z.coerce.date()',    // DB returns Date object
        timestamp: 'z.coerce.date()',   // DB returns Date object
        reference: 'z.string().uuid()',
        user_reference: 'z.string().uuid()',
        currency: 'z.number()',
      };
      return dbTypeMap[fieldType] || 'z.unknown()';
    } else {
      const jsonTypeMap: Record<string, string> = {
        string: 'z.string()',
        text: 'z.string()',
        number: 'z.number()',
        integer: 'z.number().int()',
        boolean: 'z.boolean()',
        date: 'z.string().date()',      // JSON input is string "2024-02-10"
        datetime: 'z.string().datetime()', // JSON input is ISO string
        timestamp: 'z.string().datetime()', // JSON input is ISO string
        reference: 'z.string().uuid()',
        user_reference: 'z.string().uuid()',
        currency: 'z.number()',
      };
      return jsonTypeMap[fieldType] || 'z.unknown()';
    }
  }

  generate(): string {
    const imports = `import { z } from 'zod';\n`;
    const schemas = this.manifests.map(m => this.generateEntitySchema(m)).join('\n');
    return imports + schemas;
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${manifest.entity}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const imports = `import { z } from 'zod';\n`;
    const schema = this.generateEntitySchema(manifest);
    return imports + schema;
  }
}
