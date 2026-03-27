import type { EntityManifest } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export class RouteGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  private safeVariableName(name: string): string {
    // JavaScript/TypeScript reserved keywords
    const reservedKeywords = [
      'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
      'delete', 'do', 'else', 'enum', 'export', 'extends', 'false', 'finally',
      'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
      'null', 'return', 'super', 'switch', 'this', 'throw', 'true', 'try',
      'typeof', 'var', 'void', 'while', 'with', 'yield', 'await',
      'implements', 'interface', 'package', 'private', 'protected', 'public', 'static'
    ];

    const lower = name.toLowerCase();
    if (reservedKeywords.includes(lower)) {
      return `${lower}Record`;
    }
    return lower;
  }

  private getTransitionName(from: string, to: string): string {
    // Generate semantic transition name
    const nameMap: Record<string, string> = {
      assigned: 'assign',
      closed: 'close',
      in_progress: 'start',
      resolved: 'resolve',
      rejected: 'reject',
      approved: 'approve',
      published: 'publish',
      archived: 'archive',
      active: 'active',
      inactive: 'inactive',
    };
    return nameMap[to] || to;
  }

  private generateCRUDRoutes(manifest: EntityManifest): string {
    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();

    return `
  // ${manifest.entity} CRUD routes
  router.get('/${entityPlural}', async (req, res) => {
    // TODO: Implement list ${entityPlural}
    // Support pagination: page, limit, sort query parameters
    res.json({ data: [], meta: { page: 1, limit: 50, total: 0 } });
  });

  router.post('/${entityPlural}', async (req, res) => {
    // TODO: Implement create ${entityLower}
    // Validate required fields: ${manifest.fields.filter(f => f.required).map(f => f.name).join(', ')}
    res.status(201).json({ id: 'uuid', ...req.body });
  });

  router.get('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement get ${entityLower}
    const { id } = req.params;
    res.json({ id, message: '${manifest.entity} not found' });
  });

  router.patch('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement update ${entityLower}
    const { id } = req.params;
    res.json({ id, ...req.body });
  });

  router.delete('/${entityPlural}/:id', async (req, res) => {
    // TODO: Implement delete ${entityLower}
    const { id } = req.params;
    res.status(204).send();
  });
`;
  }

  private generateLifecycleRoutes(manifest: EntityManifest): string {
    if (!manifest.lifecycle) return '';

    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const routes: string[] = [];

    for (const transition of manifest.lifecycle.transitions) {
      const fromState = Array.isArray(transition.from) ? transition.from[0] : transition.from;
      const transitionName = this.getTransitionName(fromState, transition.to);
      const requiredFields = transition.requires ? transition.requires.join(', ') : 'none';

      routes.push(`
  router.post('/${entityPlural}/:id/transitions/${transitionName}', async (req, res) => {
    // TODO: Implement ${transitionName} transition for ${entityLower}
    // Required fields: ${requiredFields}
    // Validate transition from ${fromState} to ${transition.to}
    const { id } = req.params;
    res.json({ id, state: '${transition.to}', ...req.body });
  });`);
    }

    return routes.join('\n');
  }

  private generateCapabilityRoutes(manifest: EntityManifest): string {
    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const routes: string[] = [];

    for (const capability of manifest.capabilities) {
      if (capability.capability === 'audit') {
        routes.push(`
  router.get('/${entityPlural}/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for ${entityLower}
    const { id } = req.params;
    res.json([]);
  });`);
      }

      if (capability.capability === 'assignment') {
        routes.push(`
  router.post('/${entityPlural}/:id/assign', async (req, res) => {
    // TODO: Implement assignment for ${entityLower}
    // Required: assigned_to in request body
    const { id } = req.params;
    const { assigned_to, notes } = req.body;
    res.json({ id, assigned_to, assigned_at: new Date().toISOString() });
  });

  router.get('/${entityPlural}/:id/assignment-history', async (req, res) => {
    // TODO: Implement assignment history for ${entityLower}
    const { id } = req.params;
    res.json([]);
  });`);
      }

      if (capability.capability === 'escalation') {
        routes.push(`
  router.get('/${entityPlural}/:id/escalations', async (req, res) => {
    // TODO: Implement escalation status for ${entityLower}
    const { id } = req.params;
    res.json({ escalation_status: 'none' });
  });

  router.post('/${entityPlural}/:id/escalate', async (req, res) => {
    // TODO: Implement manual escalation for ${entityLower}
    const { id } = req.params;
    const { escalated_to, reason } = req.body;
    res.json({ id, escalated_to, escalated_at: new Date().toISOString() });
  });`);
      }

      if (capability.capability === 'approval') {
        routes.push(`
  router.get('/${entityPlural}/:id/approvals', async (req, res) => {
    // TODO: Implement approval history for ${entityLower}
    const { id } = req.params;
    res.json([]);
  });

  router.post('/${entityPlural}/:id/approvals', async (req, res) => {
    // TODO: Implement approval request for ${entityLower}
    const { id } = req.params;
    const { approver, notes } = req.body;
    res.json({ id, status: 'pending' });
  });`);
      }

      if (capability.capability === 'sla') {
        routes.push(`
  router.get('/${entityPlural}/:id/sla-status', async (req, res) => {
    // TODO: Implement SLA status for ${entityLower}
    const { id } = req.params;
    res.json({ sla_breached: false, time_remaining_ms: 3600000 });
  });`);
      }
    }

    return routes.join('\n');
  }

  generate(): string {
    const imports = `import { Router } from 'express';
import type { Request, Response } from 'express';

export const router = Router();
`;

    const routes = this.manifests.map(manifest => {
      const crud = this.generateCRUDRoutes(manifest);
      const lifecycle = this.generateLifecycleRoutes(manifest);
      const capabilities = this.generateCapabilityRoutes(manifest);
      return crud + lifecycle + capabilities;
    }).join('\n');

    return imports + routes;
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${pluralize(manifest.entity).toLowerCase()}.ts`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const routerName = `${entityLower}Router`;

    const imports = `import { Router } from 'express';
import { ${manifest.entity}Schema, Create${manifest.entity}Schema, Update${manifest.entity}Schema } from '../schemas/${manifest.entity}.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const ${routerName} = Router();
`;

    const crud = this.generateCRUDRoutesForEntity(manifest, routerName);
    const lifecycle = this.generateLifecycleRoutesForEntity(manifest, routerName);
    const capabilities = this.generateCapabilityRoutesForEntity(manifest, routerName);

    return imports + crud + lifecycle + capabilities;
  }

  private generateCRUDRoutesForEntity(manifest: EntityManifest, routerName: string): string {
    const entity = manifest.entity;
    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const varName = this.safeVariableName(manifest.entity);

    return `
// CREATE
${routerName}.post('/${entityPlural}', async (req, res, next) => {
  try {
    const validated = Create${entity}Schema.parse(req.body);
    const modified = await hooks.${entityPlural}.beforeCreate?.(validated) ?? validated;
    const ${varName} = await repositories.${entityLower}.create(modified);
    await hooks.${entityPlural}.afterCreate?.(${varName});
    res.status(201).json(${varName});
  } catch (error) {
    next(error);
  }
});

// READ ALL
${routerName}.get('/${entityPlural}', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.${entityLower}.findAll({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      sort: sort as string,
      filters
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// READ ONE
${routerName}.get('/${entityPlural}/:id', async (req, res, next) => {
  try {
    const ${varName} = await repositories.${entityLower}.findById(req.params.id);
    if (!${varName}) {
      return res.status(404).json({ error: '${entity} not found' });
    }
    res.json(${varName});
  } catch (error) {
    next(error);
  }
});

// UPDATE
${routerName}.patch('/${entityPlural}/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = Update${entity}Schema.parse(data);
    const modified = await hooks.${entityPlural}.beforeUpdate?.(req.params.id, validated) ?? validated;
    const ${varName} = await repositories.${entityLower}.update(req.params.id, version, modified);
    await hooks.${entityPlural}.afterUpdate?.(${varName});
    res.json(${varName});
  } catch (error) {
    next(error);
  }
});

// DELETE
${routerName}.delete('/${entityPlural}/:id', async (req, res, next) => {
  try {
    await hooks.${entityPlural}.beforeDelete?.(req.params.id);
    await repositories.${entityLower}.delete(req.params.id);
    await hooks.${entityPlural}.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
`;
  }

  private generateLifecycleRoutesForEntity(manifest: EntityManifest, routerName: string): string {
    if (!manifest.lifecycle) return '';

    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const routes: string[] = [];

    for (const transition of manifest.lifecycle.transitions) {
      const fromState = Array.isArray(transition.from) ? transition.from[0] : transition.from;
      const transitionName = this.getTransitionName(fromState, transition.to);
      const requiredFields = transition.requires ? transition.requires.join(', ') : 'none';

      routes.push(`
  ${routerName}.post('/${entityPlural}/:id/transitions/${transitionName}', async (req, res) => {
    // TODO: Implement ${transitionName} transition for ${entityLower}
    // Required fields: ${requiredFields}
    // Validate transition from ${fromState} to ${transition.to}
    const { id } = req.params;
    res.json({ id, state: '${transition.to}', ...req.body });
  });`);
    }

    return routes.join('\n');
  }

  private generateCapabilityRoutesForEntity(manifest: EntityManifest, routerName: string): string {
    const entityPlural = pluralize(manifest.entity);
    const entityLower = manifest.entity.toLowerCase();
    const varName = this.safeVariableName(manifest.entity);
    const routes: string[] = [];

    for (const capability of manifest.capabilities) {
      if (capability.capability === 'audit') {
        routes.push(`
  ${routerName}.get('/${entityPlural}/:id/audit', async (req, res) => {
    // TODO: Implement audit trail for ${entityLower}
    const { id } = req.params;
    res.json([]);
  });`);
      }

      if (capability.capability === 'assignment') {
        routes.push(`
  // ASSIGN
  ${routerName}.post('/${entityPlural}/:id/assign', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'user_id is required' });
      }

      // Fetch current entity to get version
      const current = await repositories.${entityLower}.findById(id);
      if (!current) {
        return res.status(404).json({ error: '${manifest.entity} not found' });
      }

      const ${varName} = await repositories.${entityLower}.update(id, current.version, {
        assigned_to: user_id,
        assigned_at: new Date()
      });

      res.json(${varName});
    } catch (error) {
      next(error);
    }
  });

  // UNASSIGN
  ${routerName}.post('/${entityPlural}/:id/unassign', async (req, res, next) => {
    try {
      const { id } = req.params;

      // Fetch current entity to get version
      const current = await repositories.${entityLower}.findById(id);
      if (!current) {
        return res.status(404).json({ error: '${manifest.entity} not found' });
      }

      const ${varName} = await repositories.${entityLower}.update(id, current.version, {
        assigned_to: null,
        assigned_at: null
      });

      res.json(${varName});
    } catch (error) {
      next(error);
    }
  });

  // ASSIGNMENT HISTORY
  ${routerName}.get('/${entityPlural}/:id/assignment-history', async (req, res, next) => {
    try {
      // TODO: Implement assignment history tracking
      // Requires audit trail of assigned_to/assigned_at changes
      const { id } = req.params;
      res.json([]);
    } catch (error) {
      next(error);
    }
  });`);
      }

      if (capability.capability === 'escalation') {
        routes.push(`
  ${routerName}.get('/${entityPlural}/:id/escalations', async (req, res) => {
    // TODO: Implement escalation status for ${entityLower}
    const { id } = req.params;
    res.json({ escalation_status: 'none' });
  });

  ${routerName}.post('/${entityPlural}/:id/escalate', async (req, res) => {
    // TODO: Implement manual escalation for ${entityLower}
    const { id } = req.params;
    const { escalated_to, reason } = req.body;
    res.json({ id, escalated_to, escalated_at: new Date().toISOString() });
  });`);
      }

      if (capability.capability === 'approval') {
        routes.push(`
  ${routerName}.get('/${entityPlural}/:id/approvals', async (req, res) => {
    // TODO: Implement approval history for ${entityLower}
    const { id } = req.params;
    res.json([]);
  });

  ${routerName}.post('/${entityPlural}/:id/approvals', async (req, res) => {
    // TODO: Implement approval request for ${entityLower}
    const { id } = req.params;
    const { approver, notes } = req.body;
    res.json({ id, status: 'pending' });
  });`);
      }

      if (capability.capability === 'sla') {
        routes.push(`
  ${routerName}.get('/${entityPlural}/:id/sla-status', async (req, res) => {
    // TODO: Implement SLA status for ${entityLower}
    const { id } = req.params;
    res.json({ sla_breached: false, time_remaining_ms: 3600000 });
  });`);
      }
    }

    return routes.join('\n');
  }
}
