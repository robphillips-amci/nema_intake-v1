import type { EntityManifest } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class MigrationGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  private getSQLType(fieldType: string): string {
    const typeMap: Record<string, string> = {
      string: 'VARCHAR(255)',
      text: 'TEXT',
      number: 'DECIMAL',
      integer: 'INTEGER',
      boolean: 'BOOLEAN',
      date: 'DATE',
      datetime: 'TIMESTAMP',
      timestamp: 'TIMESTAMP',
      reference: 'UUID',
      user_reference: 'UUID',
      currency: 'DECIMAL(10,2)',
    };
    return typeMap[fieldType] || 'TEXT';
  }

  private generateTableSchema(manifest: EntityManifest): string {
    const tableName = pluralize(manifest.entity);
    const columns: string[] = [];
    const foreignKeys: string[] = [];

    // Base columns
    columns.push('  id UUID PRIMARY KEY DEFAULT gen_random_uuid()');

    // Reserved governance field names that should not be in manifest fields
    const reservedFields = ['id', 'created_at', 'updated_at', 'deleted_at', 'version', 'created_by', 'updated_by'];

    // Entity fields
    for (const field of manifest.fields) {
      // Skip reserved governance fields - they'll be added automatically later
      if (reservedFields.includes(field.name)) {
        console.warn(`⚠️  Warning: Field "${field.name}" in ${manifest.entity} manifest is reserved and will be ignored. Reserved fields: ${reservedFields.join(', ')}`);
        continue;
      }

      let sqlType: string;

      if (field.type === 'array') {
        // Array types should be PostgreSQL arrays (e.g., TEXT[])
        sqlType = 'TEXT[]';
      } else if (field.type === 'enum' && field.values) {
        sqlType = `VARCHAR(50) CHECK (${field.name} IN (${field.values.map(v => `'${v}'`).join(', ')}))`;
      } else if (field.type === 'object') {
        // JSON objects stored as JSONB
        sqlType = 'JSONB';
      } else {
        sqlType = this.getSQLType(field.type);
      }

      const nullable = field.required ? 'NOT NULL' : '';
      columns.push(`${field.name} ${sqlType} ${nullable}`.trim());

      // Track foreign key constraints for reference fields
      if ((field.type === 'reference' || field.type === 'user_reference') && field.target) {
        const targetTable = pluralize(field.target);
        foreignKeys.push(`  FOREIGN KEY (${field.name}) REFERENCES ${targetTable}(id)`);
      }
    }

    // Lifecycle state column
    if (manifest.lifecycle) {
      // Extract state names (states can be strings or objects with 'name' property)
      const stateNames = manifest.lifecycle.states.map((s: any) =>
        typeof s === 'string' ? s : s.name
      );
      const states = stateNames.map(s => `'${s}'`).join(', ');
      const initial = manifest.lifecycle.initial;
      columns.push(`  state VARCHAR(50) NOT NULL DEFAULT '${initial}' CHECK (state IN (${states}))`);
    }

    // Capability-specific columns
    for (const capability of manifest.capabilities) {
      if (capability.capability === 'assignment') {
        columns.push('  assigned_to UUID');
        columns.push('  assigned_at TIMESTAMP');
        columns.push('  assigned_by UUID');
      }
      if (capability.capability === 'escalation') {
        columns.push('  escalated_to UUID');
        columns.push('  escalated_at TIMESTAMP');
        columns.push('  escalation_reason TEXT');
      }
      if (capability.capability === 'sla') {
        columns.push('  sla_target_at TIMESTAMP');
        columns.push('  sla_breached_at TIMESTAMP');
      }
    }

    // Governance columns
    columns.push('  created_at TIMESTAMP NOT NULL DEFAULT NOW()');
    columns.push('  updated_at TIMESTAMP NOT NULL DEFAULT NOW()');
    columns.push('  deleted_at TIMESTAMP');
    columns.push('  version INTEGER NOT NULL DEFAULT 1');

    // Audit columns if capability present
    if (manifest.capabilities.some(c => c.capability === 'audit')) {
      columns.push('  created_by UUID REFERENCES platform.users(id)');
      columns.push('  updated_by UUID REFERENCES platform.users(id)');
    }

    // Combine columns and foreign keys
    const allConstraints = [...columns, ...foreignKeys];

    return `
-- Drop table if exists (for development/testing - allows clean regeneration)
DROP TABLE IF EXISTS ${tableName} CASCADE;

CREATE TABLE ${tableName} (
${allConstraints.join(',\n')}
);

CREATE INDEX IF NOT EXISTS idx_${tableName}_deleted ON ${tableName}(deleted_at) WHERE deleted_at IS NULL;
`;
  }

  generate(): string {
    return this.manifests.map(m => this.generateTableSchema(m)).join('\n');
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `create_${pluralize(manifest.entity)}.sql`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    return this.generateTableSchema(manifest);
  }
}
