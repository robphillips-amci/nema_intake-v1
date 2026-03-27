import type { EntityManifest } from '../../core/schema/manifest.js';

export class RepositoryGenerator {
  constructor(
    private manifests: EntityManifest[],
    private appName: string
  ) {}

  generate(): Record<string, string> {
    const output: Record<string, string> = {};

    for (const manifest of this.manifests) {
      const className = `${manifest.entity}Repository`;
      const fileName = `${className}.ts`;

      output[fileName] = this.generateRepositoryFile(manifest);
    }

    return output;
  }

  private generateRepositoryFile(manifest: EntityManifest): string {
    const className = `${manifest.entity}Repository`;
    const schemaName = this.appName.replace(/-/g, '_');
    const tableName = `${manifest.entity.toLowerCase()}s`;

    const imports = this.generateImports(manifest);
    const basicCRUD = this.generateBasicCRUD(manifest, schemaName, tableName);
    const capabilityMethods = this.generateCapabilityMethods(manifest, schemaName, tableName);

    return `${imports}

export class ${className} {
  constructor(private db: DatabasePool) {}

${basicCRUD}

${capabilityMethods}
}
`;
  }

  private generateImports(manifest: EntityManifest): string {
    return `import type { DatabasePool } from '@cohesive/db';
import type { PaginatedResult, FindAllFilters } from '@cohesive/types';
import { ${manifest.entity}Schema } from '../schemas/${manifest.entity}.js';
import type { ${manifest.entity}, Create${manifest.entity} } from '../schemas/${manifest.entity}.js';
import { v4 as uuid } from 'uuid';`;
  }

  private generateBasicCRUD(manifest: EntityManifest, schemaName: string, tableName: string): string {
    const entity = manifest.entity;
    const hasAudit = manifest.capabilities?.some(c => c.capability === 'audit');

    // Build field lists
    const fieldNames = this.getFieldNames(manifest);
    const auditFields = hasAudit ? ', created_by, updated_by' : '';
    const lifecycleField = manifest.lifecycle ? ', state' : '';
    const allFieldNames = fieldNames.join(', ') + auditFields + lifecycleField;

    // Build value placeholders
    let nextParam = 2;
    const fieldPlaceholders = this.getPlaceholders(nextParam, manifest.fields.length);
    nextParam += manifest.fields.length;
    const auditPlaceholders = hasAudit ? `, $${nextParam}, $${nextParam + 1}` : '';
    nextParam += hasAudit ? 2 : 0;
    const lifecyclePlaceholder = manifest.lifecycle ? `, $${nextParam}` : '';
    const allPlaceholders = fieldPlaceholders + auditPlaceholders + lifecyclePlaceholder;

    // Build value accessors
    const fieldAccessors = this.getFieldAccessors(manifest);
    const auditAccessors = hasAudit ? ', data.created_by ?? null, data.updated_by ?? null' : '';
    const lifecycleAccessor = manifest.lifecycle ? `, '${manifest.lifecycle.initial}'` : '';
    const allAccessors = fieldAccessors + auditAccessors + lifecycleAccessor;

    return `  async create(data: Create${entity}): Promise<${entity}> {
    const result = await this.db.query(\`
      INSERT INTO ${tableName} (
        id, ${allFieldNames},
        created_at, updated_at, version
      ) VALUES ($1, ${allPlaceholders}, NOW(), NOW(), 1)
      RETURNING *
    \`, [uuid(), ${allAccessors}]);

    return ${entity}Schema.parse(result.rows[0]);
  }

  async findAll(filters: FindAllFilters = {}): Promise<PaginatedResult<${entity}>> {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const result = await this.db.query(\`
      SELECT * FROM ${tableName}
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    \`, [limit, offset]);

    const countResult = await this.db.query(\`
      SELECT COUNT(*) FROM ${tableName}
      WHERE deleted_at IS NULL
    \`);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows.map(row => ${entity}Schema.parse(row)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<${entity} | null> {
    const result = await this.db.query(\`
      SELECT * FROM ${tableName}
      WHERE id = $1 AND deleted_at IS NULL
    \`, [id]);

    return result.rows[0] ? ${entity}Schema.parse(result.rows[0]) : null;
  }

  async update(id: string, version: number, data: Partial<${entity}>): Promise<${entity}> {
    // Check if entity exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error('Entity not found');
    }

    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'version');
    const setClauses = fields.map((field, i) => \`\${field} = $\${i + 3}\`).join(', ');
    const values = fields.map(field => data[field as keyof ${entity}]);

    // Add comma only if there are user fields to update
    const setClause = setClauses ? \`\${setClauses}, \` : '';

    const result = await this.db.query(\`
      UPDATE ${tableName}
      SET \${setClause}updated_at = NOW(), version = version + 1
      WHERE id = $1 AND version = $2 AND deleted_at IS NULL
      RETURNING *
    \`, [id, version, ...values]);

    if (result.rows.length === 0) {
      throw new Error('Concurrency error: version mismatch');
    }

    return ${entity}Schema.parse(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.query(\`
      UPDATE ${tableName}
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
    \`, [id]);

    if (result.rowCount === 0) {
      throw new Error('Entity not found');
    }
  }`;
  }

  private generateCapabilityMethods(manifest: EntityManifest, schemaName: string, tableName: string): string {
    const methods: string[] = [];

    if (manifest.lifecycle) {
      methods.push(`
  async findByState(state: string): Promise<${manifest.entity}[]> {
    const result = await this.db.query(\`
      SELECT * FROM ${tableName}
      WHERE state = $1 AND deleted_at IS NULL
    \`, [state]);

    return result.rows.map(row => ${manifest.entity}Schema.parse(row));
  }

  async transitionState(id: string, fromState: string, toState: string): Promise<${manifest.entity}> {
    const result = await this.db.query(\`
      UPDATE ${tableName}
      SET state = $3, updated_at = NOW()
      WHERE id = $1 AND state = $2 AND deleted_at IS NULL
      RETURNING *
    \`, [id, fromState, toState]);

    if (result.rows.length === 0) {
      throw new Error('Invalid state transition or entity not found');
    }

    return ${manifest.entity}Schema.parse(result.rows[0]);
  }`);
    }

    const assignmentCap = manifest.capabilities?.find(c => c.capability === 'assignment');
    if (assignmentCap) {
      methods.push(`
  async findAssignedTo(userId: string): Promise<${manifest.entity}[]> {
    const result = await this.db.query(\`
      SELECT * FROM ${tableName}
      WHERE assigned_to = $1 AND deleted_at IS NULL
    \`, [userId]);

    return result.rows.map(row => ${manifest.entity}Schema.parse(row));
  }`);
    }

    return methods.join('\n');
  }

  private getFieldNames(manifest: EntityManifest): string[] {
    return manifest.fields.map(f => f.name);
  }

  private getPlaceholders(start: number, count: number): string {
    return Array.from({ length: count }, (_, i) => `$${start + i}`).join(', ');
  }

  private getFieldAccessors(manifest: EntityManifest): string {
    return manifest.fields.map(f => `data.${f.name}`).join(', ');
  }
}
