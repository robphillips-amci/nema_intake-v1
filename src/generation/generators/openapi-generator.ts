import type { EntityManifest, FieldDefinition } from '../../core/schema/manifest.js';
import { pluralize } from '../../core/utils/pluralization.js';
import { stringify } from 'yaml';

export interface GeneratedFile {
  filename: string;
  content: string;
}

export interface OpenAPISpec {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  servers: Array<{ url: string }>;
  paths: Record<string, any>;
  components: {
    schemas: Record<string, any>;
    responses: Record<string, any>;
    parameters: Record<string, any>;
  };
}

export class OpenAPIGenerator {
  private manifests: EntityManifest[];

  constructor(manifests: EntityManifest[]) {
    this.manifests = manifests;
  }

  private mapFieldType(field: FieldDefinition): any {
    const baseMapping: Record<string, any> = {
      string: { type: 'string' },
      text: { type: 'string' },
      number: { type: 'number' },
      integer: { type: 'integer' },
      currency: { type: 'number', format: 'currency' },
      boolean: { type: 'boolean' },
      date: { type: 'string', format: 'date' },
      datetime: { type: 'string', format: 'date-time' },
      timestamp: { type: 'string', format: 'date-time' },
      reference: { type: 'string', format: 'uuid' },
      user_reference: { type: 'string', format: 'uuid' },
      array: { type: 'array', items: { type: 'string' } },
      object: { type: 'object' },
      json: { type: 'object' },
    };

    if (field.type === 'enum' && field.values) {
      return { type: 'string', enum: field.values };
    }

    if (field.type === 'choice_list') {
      return { type: 'string' };
    }

    return baseMapping[field.type] || { type: 'string' };
  }

  private generateEntitySchema(manifest: EntityManifest): any {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    // Reserved governance field names that should not be in manifest fields
    const reservedFields = ['id', 'created_at', 'updated_at', 'deleted_at', 'version', 'created_by', 'updated_by'];

    for (const field of manifest.fields) {
      // Skip reserved governance fields - they're defined in BaseEntity/AuditableEntity
      if (reservedFields.includes(field.name)) {
        console.warn(`⚠️  Warning: Field "${field.name}" in ${manifest.entity} manifest is reserved and will be ignored. Reserved fields: ${reservedFields.join(', ')}`);
        continue;
      }

      properties[field.name] = {
        ...this.mapFieldType(field),
        description: field.description,
      };

      if (field.required) {
        required.push(field.name);
      }
    }

    const hasAudit = manifest.capabilities.some(c => c.capability === 'audit');
    const baseRef = hasAudit ? 'AuditableEntity' : 'BaseEntity';

    return {
      allOf: [
        { $ref: `#/components/schemas/${baseRef}` },
        {
          type: 'object',
          properties,
          required,
        },
      ],
    };
  }

  private generateBaseSchemas(): Record<string, any> {
    return {
      BaseEntity: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
          deleted_at: { type: ['string', 'null'], format: 'date-time' },
          version: { type: 'integer' },
        },
        required: ['id', 'created_at', 'updated_at', 'version'],
      },
      AuditableEntity: {
        allOf: [
          { $ref: '#/components/schemas/BaseEntity' },
          {
            type: 'object',
            properties: {
              created_by: { type: 'string', format: 'uuid' },
              updated_by: { type: 'string', format: 'uuid' },
            },
            required: ['created_by', 'updated_by'],
          },
        ],
      },
      AssignableEntity: {
        type: 'object',
        properties: {
          assigned_to: { type: ['string', 'null'], format: 'uuid' },
          assigned_at: { type: ['string', 'null'], format: 'date-time' },
          assigned_by: { type: ['string', 'null'], format: 'uuid' },
        },
      },
      AuditLogEntry: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          entity: { type: 'string' },
          entity_id: { type: 'string', format: 'uuid' },
          action: { type: 'string', enum: ['create', 'update', 'delete', 'state_change'] },
          changed_by: { type: 'string', format: 'uuid' },
          changed_at: { type: 'string', format: 'date-time' },
          changes: { type: 'object' },
          previous_values: { type: 'object' },
          new_values: { type: 'object' },
        },
      },
    };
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
    };
    return nameMap[to] || to;
  }

  private getRequiredFieldsSchema(fields: string[]): Record<string, any> {
    const schema: Record<string, any> = {};
    for (const field of fields) {
      schema[field] = { type: 'string' };
    }
    return schema;
  }

  private generateLifecyclePaths(manifest: EntityManifest): Record<string, any> {
    if (!manifest.lifecycle) return {};

    const paths: Record<string, any> = {};
    const entityPlural = pluralize(manifest.entity);

    for (const transition of manifest.lifecycle.transitions) {
      const fromState = Array.isArray(transition.from) ? transition.from[0] : transition.from;
      const transitionName = this.getTransitionName(fromState, transition.to);
      const path = `/${entityPlural}/{id}/transitions/${transitionName}`;

      paths[path] = {
        post: {
          summary: `Transition ${manifest.entity} to ${transition.to}`,
          operationId: `${transitionName}${manifest.entity}`,
          tags: [manifest.entity],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          requestBody: transition.requires ? {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: this.getRequiredFieldsSchema(transition.requires),
                  required: transition.requires,
                },
              },
            },
          } : undefined,
          responses: {
            '200': {
              description: 'Transition successful',
              content: {
                'application/json': {
                  schema: { $ref: `#/components/schemas/${manifest.entity}` },
                },
              },
            },
            '400': { $ref: '#/components/responses/BadRequest' },
            '409': { $ref: '#/components/responses/Conflict' },
          },
        },
      };
    }

    return paths;
  }

  private generateCapabilityPaths(manifest: EntityManifest): Record<string, any> {
    const paths: Record<string, any> = {};
    const entityPlural = pluralize(manifest.entity);

    for (const capability of manifest.capabilities) {
      if (capability.capability === 'audit') {
        paths[`/${entityPlural}/{id}/audit`] = {
          get: {
            summary: `Get ${manifest.entity} audit trail`,
            operationId: `get${manifest.entity}Audit`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: {
              '200': {
                description: 'Audit trail',
                content: {
                  'application/json': {
                    schema: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/AuditLogEntry' },
                    },
                  },
                },
              },
            },
          },
        };
      }

      if (capability.capability === 'assignment') {
        paths[`/${entityPlural}/{id}/assign`] = {
          post: {
            summary: `Assign ${manifest.entity}`,
            operationId: `manage${manifest.entity}Assignment`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      assigned_to: { type: 'string', format: 'uuid' },
                      notes: { type: 'string' },
                    },
                    required: ['assigned_to'],
                  },
                },
              },
            },
            responses: {
              '200': {
                description: 'Assigned',
                content: {
                  'application/json': {
                    schema: { $ref: `#/components/schemas/${manifest.entity}` },
                  },
                },
              },
            },
          },
        };

        paths[`/${entityPlural}/{id}/assignment-history`] = {
          get: {
            summary: `Get ${manifest.entity} assignment history`,
            operationId: `get${manifest.entity}AssignmentHistory`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: {
              '200': {
                description: 'Assignment history',
                content: {
                  'application/json': {
                    schema: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          assigned_to: { type: 'string', format: 'uuid' },
                          assigned_at: { type: 'string', format: 'date-time' },
                          assigned_by: { type: 'string', format: 'uuid' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        };
      }

      if (capability.capability === 'escalation') {
        paths[`/${entityPlural}/{id}/escalations`] = {
          get: {
            summary: `Get ${manifest.entity} escalations`,
            operationId: `get${manifest.entity}Escalations`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: {
              '200': {
                description: 'Escalation status',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        escalation_status: { type: 'string', enum: ['none', 'scheduled', 'escalated'] },
                        escalation_scheduled_at: { type: ['string', 'null'], format: 'date-time' },
                        escalation_due_at: { type: ['string', 'null'], format: 'date-time' },
                        escalated_to: { type: ['string', 'null'], format: 'uuid' },
                        escalated_at: { type: ['string', 'null'], format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
        };

        paths[`/${entityPlural}/{id}/escalate`] = {
          post: {
            summary: `Manually escalate ${manifest.entity}`,
            operationId: `escalate${manifest.entity}`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      escalated_to: { type: 'string', format: 'uuid' },
                      reason: { type: 'string' },
                    },
                    required: ['escalated_to'],
                  },
                },
              },
            },
            responses: {
              '200': {
                description: 'Escalated',
                content: {
                  'application/json': {
                    schema: { $ref: `#/components/schemas/${manifest.entity}` },
                  },
                },
              },
              '403': { $ref: '#/components/responses/Forbidden' },
            },
          },
        };
      }

      if (capability.capability === 'approval') {
        paths[`/${entityPlural}/{id}/approvals`] = {
          get: {
            summary: `Get ${manifest.entity} approvals`,
            operationId: `get${manifest.entity}Approvals`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: {
              '200': {
                description: 'Approval history',
                content: {
                  'application/json': {
                    schema: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          approved_by: { type: 'string', format: 'uuid' },
                          approved_at: { type: 'string', format: 'date-time' },
                          rejection_reason: { type: ['string', 'null'] },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          post: {
            summary: `Request approval for ${manifest.entity}`,
            operationId: `request${manifest.entity}Approval`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      approver: { type: 'string', format: 'uuid' },
                      notes: { type: 'string' },
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Approval requested' },
            },
          },
        };
      }

      if (capability.capability === 'sla') {
        paths[`/${entityPlural}/{id}/sla-status`] = {
          get: {
            summary: `Get ${manifest.entity} SLA status`,
            operationId: `get${manifest.entity}SLAStatus`,
            tags: [manifest.entity],
            parameters: [
              { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: {
              '200': {
                description: 'SLA status',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        sla_target: { type: 'string', format: 'date-time' },
                        sla_breached: { type: 'boolean' },
                        sla_breached_at: { type: ['string', 'null'], format: 'date-time' },
                        time_remaining_ms: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        };
      }
    }

    return paths;
  }

  private generateCRUDPaths(manifest: EntityManifest): Record<string, any> {
    const entityPlural = pluralize(manifest.entity);
    const paths: Record<string, any> = {};

    // List and Create
    paths[`/${entityPlural}`] = {
      get: {
        summary: `List ${entityPlural}`,
        operationId: `list${manifest.entity}s`,
        tags: [manifest.entity],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Sort' },
        ],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: `#/components/schemas/${manifest.entity}` },
                    },
                    meta: {
                      type: 'object',
                      properties: {
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                        total: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        summary: `Create ${manifest.entity}`,
        operationId: `create${manifest.entity}`,
        tags: [manifest.entity],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        responses: {
          '201': {
            description: 'Created',
            content: {
              'application/json': {
                schema: { $ref: `#/components/schemas/${manifest.entity}` },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
        },
      },
    };

    // Read, Update, Delete
    paths[`/${entityPlural}/{id}`] = {
      get: {
        summary: `Get ${manifest.entity}`,
        operationId: `get${manifest.entity}`,
        tags: [manifest.entity],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: { $ref: `#/components/schemas/${manifest.entity}` },
              },
            },
          },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        summary: `Update ${manifest.entity}`,
        operationId: `update${manifest.entity}`,
        tags: [manifest.entity],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${manifest.entity}` },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated',
            content: {
              'application/json': {
                schema: { $ref: `#/components/schemas/${manifest.entity}` },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        summary: `Delete ${manifest.entity}`,
        operationId: `delete${manifest.entity}`,
        tags: [manifest.entity],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '204': { description: 'Deleted' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    };

    return paths;
  }

  private generateCommonComponents(): { responses: Record<string, any>; parameters: Record<string, any> } {
    return {
      responses: {
        BadRequest: {
          description: 'Bad Request',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        NotFound: {
          description: 'Not Found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        Conflict: {
          description: 'Conflict - Transition not allowed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: { type: 'string' },
                  message: { type: 'string' },
                  details: {
                    type: 'object',
                    properties: {
                      current_state: { type: 'string' },
                      attempted_transition: { type: 'string' },
                      allowed_transitions: { type: 'array', items: { type: 'string' } },
                    },
                  },
                },
              },
            },
          },
        },
        Forbidden: {
          description: 'Forbidden - Capability not available',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: { type: 'string' },
                  message: { type: 'string' },
                  details: {
                    type: 'object',
                    properties: {
                      capability: { type: 'string' },
                      reason: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      parameters: {
        Page: {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', default: 1 },
        },
        Limit: {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 50 },
        },
        Sort: {
          name: 'sort',
          in: 'query',
          schema: { type: 'string' },
        },
      },
    };
  }

  generate(): OpenAPISpec {
    const baseSchemas = this.generateBaseSchemas();
    const entitySchemas: Record<string, any> = {};
    const paths: Record<string, any> = {};

    for (const manifest of this.manifests) {
      entitySchemas[manifest.entity] = this.generateEntitySchema(manifest);
      const crudPaths = this.generateCRUDPaths(manifest);
      const lifecyclePaths = this.generateLifecyclePaths(manifest);
      const capabilityPaths = this.generateCapabilityPaths(manifest);
      Object.assign(paths, crudPaths, lifecyclePaths, capabilityPaths);
    }

    const components = this.generateCommonComponents();

    return {
      openapi: '3.1.0',
      info: {
        title: 'Generated API',
        version: '1.0.0',
      },
      servers: [{ url: 'https://api.example.com/api/v1' }],
      paths,
      components: {
        schemas: { ...baseSchemas, ...entitySchemas },
        responses: components.responses,
        parameters: components.parameters,
      },
    };
  }

  // New method: generate per-entity files
  generateFiles(): GeneratedFile[] {
    return this.manifests.map(manifest => ({
      filename: `${pluralize(manifest.entity).toLowerCase()}.yaml`,
      content: this.generateForEntity(manifest),
    }));
  }

  private generateForEntity(manifest: EntityManifest): string {
    const spec: OpenAPISpec = {
      openapi: '3.1.0',
      info: {
        title: `${manifest.entity} API`,
        version: '1.0.0',
        description: `Generated API for ${manifest.entity} entity`,
      },
      servers: [{ url: 'https://api.example.com/api/v1' }],
      paths: {},
      components: {
        schemas: {},
        responses: {},
        parameters: {},
      },
    };

    // Generate paths for this entity only
    Object.assign(spec.paths,
      this.generateCRUDPaths(manifest),
      this.generateLifecyclePaths(manifest),
      this.generateCapabilityPaths(manifest)
    );

    // Generate schemas for this entity
    const baseSchemas = this.generateBaseSchemas();
    spec.components.schemas = {
      ...baseSchemas,
      [manifest.entity]: this.generateEntitySchema(manifest),
    };

    // Add common components
    const components = this.generateCommonComponents();
    spec.components.responses = components.responses;
    spec.components.parameters = components.parameters;

    return stringify(spec);
  }
}
