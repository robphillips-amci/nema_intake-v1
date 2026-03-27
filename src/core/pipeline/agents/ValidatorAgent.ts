/**
 * Validator Agent
 *
 * Checks if AIR/Manifest is safe, valid, and allowed.
 *
 * ALLOWED TO:
 * - Read AIR documents
 * - Read manifests
 * - Check against policy rules
 * - Approve or reject with reasons
 *
 * NOT ALLOWED TO:
 * - Modify AIR or manifests
 * - Generate anything
 * - Execute changes
 */

import type { AIR, AIRField, ExplicitRequirements } from '../../air/types.js';
import type { EntityManifest } from '../../schema/manifest.js';
import type { ValidationResult, ValidationCheck } from '../Orchestrator.js';
import { isReservedEntityName, isReservedFieldName, getReservedEntityNames } from '../../constants/reserved-names.js';

export interface IntentFidelityResult {
  valid: boolean;
  check: 'intent_fidelity';
  violations: string[];
  severity: 'error';
}

export class ValidatorAgent {
  private allowedCapabilities = [
    'audit',
    'assignment',
    'escalation',
    'approval',
    'sla',
    'lifecycle',
  ];

  constructor(
    private existingEntities: () => Promise<string[]>,
    private getManifest: (entity: string) => Promise<EntityManifest | null>
  ) {}

  /**
   * Normalize AIR from various formats the Planner might generate.
   * The Planner doesn't strictly follow the AIR interface.
   */
  private normalizeAIR(air: unknown): AIR {
    const raw = air as Record<string, unknown>;

    // Handle intent - could be string or object
    let intent: { action: string; description: string };
    if (typeof raw.intent === 'string') {
      intent = {
        action: raw.intent as string,
        description: (raw.description as string) || (raw.reasoning as string) || '',
      };
    } else if (raw.intent && typeof raw.intent === 'object') {
      intent = raw.intent as { action: string; description: string };
    } else {
      intent = { action: 'unknown', description: '' };
    }

    // Handle entity - could be nested or flat
    let entity: AIR['entity'];
    if (raw.entity && typeof raw.entity === 'object') {
      entity = raw.entity as AIR['entity'];
    } else if (raw.entity_name || raw.fields) {
      // Flat structure from Planner
      const rawFields = (raw.fields as Array<Record<string, unknown>>) || [];
      const rawCaps = (raw.capabilities as string[]) || [];

      entity = {
        name: (raw.entity_name as string) || '',
        namespace: (raw.namespace as string) || 'default',
        description: (raw.description as string) || '',
        fields: rawFields.map((f) => ({
          name: f.name as string,
          type: f.type as string,
          description: f.description as string || '',
          required: f.required as boolean || false,
          references: f.references as string,
          values: f.options as string[],
          default: f.default,
        })),
        capabilities: rawCaps.map((c) => ({ capability: c, binding: 'always' as const, reasoning: '' })),
      };
    }

    return {
      version: '1.0',
      intent: intent as AIR['intent'],
      entity,
      requestedBy: (raw.requestedBy as string) || 'unknown',
      requestedAt: (raw.requestedAt as string) || new Date().toISOString(),
      reasoning: (raw.reasoning as string) || '',
    };
  }

  async validateIntent(rawAir: AIR): Promise<ValidationResult> {
    const air = this.normalizeAIR(rawAir);
    const checks: ValidationCheck[] = [];

    // Safety checks
    checks.push(this.checkNoDestructivePatterns(air));
    checks.push(this.checkNoPrivilegeEscalation(air));
    checks.push(this.checkNoSensitiveDataExposure(air));

    // Completeness checks
    checks.push(this.checkRequiredFieldsPresent(air));
    checks.push(this.checkLifecycleCoherence(air));
    checks.push(await this.checkReferencesExist(air));

    // Policy checks
    checks.push(this.checkCapabilitiesAllowed(air));
    checks.push(this.checkEntityNameValid(air));
    checks.push(this.checkFieldNamesValid(air));

    const errors = checks.filter((c) => !c.passed && c.severity === 'error');
    const warnings = checks.filter((c) => !c.passed && c.severity === 'warning');

    return {
      valid: errors.length === 0,
      checks,
      summary:
        errors.length > 0
          ? `Intent rejected: ${errors.map((e) => e.message).join('; ')}`
          : warnings.length > 0
            ? `Intent approved with warnings: ${warnings.map((w) => w.message).join('; ')}`
            : 'Intent approved',
    };
  }

  async validateManifest(manifest: EntityManifest): Promise<ValidationResult> {
    const checks: ValidationCheck[] = [];

    // Schema checks
    checks.push(this.checkManifestSchema(manifest));
    checks.push(this.checkFieldTypesValid(manifest));
    checks.push(this.checkEnumsHaveValues(manifest));

    // Conflict checks
    checks.push(await this.checkNoCapabilityConflicts(manifest));
    checks.push(this.checkNoFieldNameCollisions(manifest));

    // Security checks
    checks.push(this.checkNoSqlInjectionRisks(manifest));
    checks.push(this.checkNoCodeInDefaults(manifest));

    const errors = checks.filter((c) => !c.passed && c.severity === 'error');

    return {
      valid: errors.length === 0,
      checks,
      summary:
        errors.length > 0
          ? `Manifest rejected: ${errors.map((e) => e.message).join('; ')}`
          : 'Manifest approved',
    };
  }

  // === Intent Validation Checks ===

  private checkNoDestructivePatterns(air: AIR): ValidationCheck {
    const dangerous = ['delete all', 'delete_all', 'drop', 'truncate', 'destroy', 'wipe', 'purge'];
    const description = air.intent.description.toLowerCase();

    const found = dangerous.some((d) => description.includes(d));

    return {
      name: 'no_destructive_patterns',
      passed: !found,
      message: found
        ? 'Intent contains potentially destructive patterns'
        : 'No destructive patterns found',
      severity: 'error',
    };
  }

  private checkNoPrivilegeEscalation(air: AIR): ValidationCheck {
    const adminCapabilities = ['admin', 'superuser', 'bypass_validation'];

    const requestedCaps = air.entity?.capabilities?.map((c) => c.capability) || [];
    const escalation = requestedCaps.some((c) =>
      adminCapabilities.includes(c.toLowerCase())
    );

    return {
      name: 'no_privilege_escalation',
      passed: !escalation,
      message: escalation
        ? 'Intent requests elevated privileges'
        : 'No privilege escalation detected',
      severity: 'error',
    };
  }

  private checkNoSensitiveDataExposure(air: AIR): ValidationCheck {
    const sensitivePatterns = ['password', 'ssn', 'social_security', 'credit_card'];

    const fields = air.entity?.fields || [];
    const sensitive = fields.filter((f) =>
      sensitivePatterns.some((p) => f.name.toLowerCase().includes(p))
    );

    if (sensitive.length > 0) {
      return {
        name: 'no_sensitive_data_exposure',
        passed: false,
        message: `Sensitive fields detected without encryption: ${sensitive.map((f) => f.name).join(', ')}`,
        severity: 'warning',
      };
    }

    return {
      name: 'no_sensitive_data_exposure',
      passed: true,
      message: 'No unprotected sensitive data patterns',
      severity: 'info',
    };
  }

  private checkRequiredFieldsPresent(air: AIR): ValidationCheck {
    if (!air.entity) {
      return {
        name: 'required_fields_present',
        passed: air.intent.action !== 'create_entity',
        message: 'Entity definition missing for create action',
        severity: 'error',
      };
    }

    const hasName = !!air.entity.name;
    const hasFields = air.entity.fields && air.entity.fields.length > 0;

    return {
      name: 'required_fields_present',
      passed: hasName && hasFields,
      message: !hasName
        ? 'Entity name is required'
        : !hasFields
          ? 'At least one field is required'
          : 'All required fields present',
      severity: 'error',
    };
  }

  private checkLifecycleCoherence(air: AIR): ValidationCheck {
    const lifecycle = air.entity?.lifecycle;
    if (!lifecycle) {
      return {
        name: 'lifecycle_coherence',
        passed: true,
        message: 'No lifecycle defined (will use default)',
        severity: 'info',
      };
    }

    // Check initial state exists
    if (!lifecycle.states.includes(lifecycle.initial)) {
      return {
        name: 'lifecycle_coherence',
        passed: false,
        message: `Initial state '${lifecycle.initial}' not in states list`,
        severity: 'error',
      };
    }

    // Check all transition states exist
    for (const t of lifecycle.transitions) {
      if (!lifecycle.states.includes(t.from)) {
        return {
          name: 'lifecycle_coherence',
          passed: false,
          message: `Transition 'from' state '${t.from}' not in states list`,
          severity: 'error',
        };
      }
      if (!lifecycle.states.includes(t.to)) {
        return {
          name: 'lifecycle_coherence',
          passed: false,
          message: `Transition 'to' state '${t.to}' not in states list`,
          severity: 'error',
        };
      }
    }

    // Check all states are reachable (simplified)
    const reachable = new Set([lifecycle.initial]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const t of lifecycle.transitions) {
        if (reachable.has(t.from) && !reachable.has(t.to)) {
          reachable.add(t.to);
          changed = true;
        }
      }
    }

    const unreachable = lifecycle.states.filter((s) => !reachable.has(s));
    if (unreachable.length > 0) {
      return {
        name: 'lifecycle_coherence',
        passed: false,
        message: `Unreachable states: ${unreachable.join(', ')}`,
        severity: 'warning',
      };
    }

    return {
      name: 'lifecycle_coherence',
      passed: true,
      message: 'Lifecycle is coherent',
      severity: 'info',
    };
  }

  private async checkReferencesExist(air: AIR): Promise<ValidationCheck> {
    const fields = air.entity?.fields || [];
    const refFields = fields.filter((f) => f.type === 'reference' && f.references);

    if (refFields.length === 0) {
      return {
        name: 'references_exist',
        passed: true,
        message: 'No references to check',
        severity: 'info',
      };
    }

    const existing = await this.existingEntities();
    const missing = refFields.filter((f) => !existing.includes(f.references!));

    return {
      name: 'references_exist',
      passed: missing.length === 0,
      message:
        missing.length > 0
          ? `Referenced entities don't exist: ${missing.map((f) => f.references).join(', ')}`
          : 'All referenced entities exist',
      severity: 'error',
    };
  }

  private checkCapabilitiesAllowed(air: AIR): ValidationCheck {
    const requested = air.entity?.capabilities?.map((c) => c.capability) || [];
    const disallowed = requested.filter(
      (c) => !this.allowedCapabilities.includes(c)
    );

    return {
      name: 'capabilities_allowed',
      passed: disallowed.length === 0,
      message:
        disallowed.length > 0
          ? `Disallowed capabilities: ${disallowed.join(', ')}`
          : 'All requested capabilities are allowed',
      severity: 'error',
    };
  }

  private checkEntityNameValid(air: AIR): ValidationCheck {
    const name = air.entity?.name;
    if (!name) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: 'Entity name is required',
        severity: 'error',
      };
    }

    // PascalCase check
    const pascalCase = /^[A-Z][a-zA-Z0-9]*$/;
    if (!pascalCase.test(name)) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: `Entity name '${name}' must be PascalCase`,
        severity: 'error',
      };
    }

    // Check for reserved entity names
    if (isReservedEntityName(name)) {
      return {
        name: 'entity_name_valid',
        passed: false,
        message: `Entity name '${name}' is reserved. Reserved names: ${getReservedEntityNames().join(', ')}`,
        severity: 'error',
      };
    }

    return {
      name: 'entity_name_valid',
      passed: true,
      message: 'Entity name is valid',
      severity: 'info',
    };
  }

  private checkFieldNamesValid(air: AIR): ValidationCheck {
    const fields = air.entity?.fields || [];
    const snakeCase = /^[a-z][a-z0-9_]*$/;

    const invalid = fields.filter((f) => !snakeCase.test(f.name));
    const reserved = fields.filter((f) => isReservedFieldName(f.name));

    const issues: string[] = [];
    if (invalid.length > 0) {
      issues.push(`Invalid field names (must be snake_case): ${invalid.map((f) => f.name).join(', ')}`);
    }
    if (reserved.length > 0) {
      issues.push(`Reserved field names: ${reserved.map((f) => f.name).join(', ')}`);
    }

    return {
      name: 'field_names_valid',
      passed: issues.length === 0,
      message: issues.length > 0 ? issues.join('; ') : 'All field names are valid',
      severity: 'error',
    };
  }

  // === Manifest Validation Checks ===

  private checkManifestSchema(manifest: EntityManifest): ValidationCheck {
    // lifecycle is optional - only required for process-driven entities
    const required = ['entity', 'fields'];
    const missing = required.filter((k) => !(k in manifest));

    return {
      name: 'manifest_schema',
      passed: missing.length === 0,
      message:
        missing.length > 0
          ? `Missing required manifest sections: ${missing.join(', ')}`
          : 'Manifest schema is valid',
      severity: 'error',
    };
  }

  private checkFieldTypesValid(manifest: EntityManifest): ValidationCheck {
    const validTypes = [
      'string',
      'text',
      'number',
      'integer',
      'currency',
      'boolean',
      'date',
      'datetime',
      'enum',
      'reference',
      'array',
      'object',
      'json',
    ];

    const invalid = manifest.fields.filter((f) => !validTypes.includes(f.type));

    return {
      name: 'field_types_valid',
      passed: invalid.length === 0,
      message:
        invalid.length > 0
          ? `Invalid field types: ${invalid.map((f) => `${f.name}:${f.type}`).join(', ')}`
          : 'All field types are valid',
      severity: 'error',
    };
  }

  private checkEnumsHaveValues(manifest: EntityManifest): ValidationCheck {
    const enums = manifest.fields.filter((f) => f.type === 'enum');
    const missing = enums.filter((f) => !f.values || f.values.length === 0);

    return {
      name: 'enums_have_values',
      passed: missing.length === 0,
      message:
        missing.length > 0
          ? `Enum fields without values: ${missing.map((f) => f.name).join(', ')}`
          : 'All enum fields have values',
      severity: 'error',
    };
  }

  private async checkNoCapabilityConflicts(
    manifest: EntityManifest
  ): Promise<ValidationCheck> {
    // Use existing conflict detector from Phase 2A
    const capabilities = manifest.capabilities?.map((c) => c.capability) || [];

    // Check for known conflicts without resolution
    const hasEscalation = capabilities.includes('escalation');
    const hasApproval = capabilities.includes('approval');

    if (hasEscalation && hasApproval) {
      const hasResolution = manifest.conflict_resolutions?.some(
        (r) =>
          r.capabilities.includes('escalation') &&
          r.capabilities.includes('approval')
      );

      if (!hasResolution) {
        return {
          name: 'no_capability_conflicts',
          passed: false,
          message:
            'escalation_capable and approval_capable require conflict resolution',
          severity: 'error',
        };
      }
    }

    return {
      name: 'no_capability_conflicts',
      passed: true,
      message: 'No capability conflicts detected',
      severity: 'info',
    };
  }

  private checkNoFieldNameCollisions(manifest: EntityManifest): ValidationCheck {
    const names = manifest.fields.map((f) => f.name);
    const duplicates = names.filter((n, i) => names.indexOf(n) !== i);

    return {
      name: 'no_field_name_collisions',
      passed: duplicates.length === 0,
      message:
        duplicates.length > 0
          ? `Duplicate field names: ${[...new Set(duplicates)].join(', ')}`
          : 'No duplicate field names',
      severity: 'error',
    };
  }

  private checkNoSqlInjectionRisks(manifest: EntityManifest): ValidationCheck {
    const dangerous = /[;'"\\]/;

    const riskyNames = manifest.fields.filter((f) => dangerous.test(f.name));

    return {
      name: 'no_sql_injection_risks',
      passed: riskyNames.length === 0,
      message:
        riskyNames.length > 0
          ? `Field names contain dangerous characters: ${riskyNames.map((f) => f.name).join(', ')}`
          : 'No SQL injection risks in field names',
      severity: 'error',
    };
  }

  private checkNoCodeInDefaults(manifest: EntityManifest): ValidationCheck {
    const codePatterns = [/function/, /=>/, /\$\{/, /eval/, /exec/];

    for (const field of manifest.fields) {
      if (field.default !== undefined && typeof field.default === 'string') {
        for (const pattern of codePatterns) {
          if (pattern.test(field.default)) {
            return {
              name: 'no_code_in_defaults',
              passed: false,
              message: `Field '${field.name}' has code-like default value`,
              severity: 'error',
            };
          }
        }
      }
    }

    return {
      name: 'no_code_in_defaults',
      passed: true,
      message: 'No code detected in default values',
      severity: 'info',
    };
  }

  // === Intent Fidelity Validation ===

  /**
   * Validates that the AIR (what_i_plan) matches the explicit requirements (what_i_heard).
   * This ensures the Planner didn't substitute, rename, or "improve" values the user explicitly stated.
   */
  validateIntentFidelity(
    whatIHeard: ExplicitRequirements,
    whatIPlan: AIR
  ): IntentFidelityResult {
    const violations: string[] = [];

    // Check entity name
    if (whatIHeard.entity_name) {
      // Case-insensitive comparison for entity name
      const plannedName = whatIPlan.entity?.name?.toLowerCase();
      const requestedName = whatIHeard.entity_name.toLowerCase();
      if (plannedName !== requestedName) {
        violations.push(
          `ENTITY NAME MISMATCH: User said "${whatIHeard.entity_name}", plan has "${whatIPlan.entity?.name}"`
        );
      }
    }

    // Check namespace
    if (whatIHeard.namespace) {
      if (whatIPlan.entity?.namespace !== whatIHeard.namespace) {
        violations.push(
          `NAMESPACE MISMATCH: User said "${whatIHeard.namespace}", plan has "${whatIPlan.entity?.namespace}"`
        );
      }
    }

    // Check explicit capabilities
    if (whatIHeard.explicit_capabilities && whatIHeard.explicit_capabilities.length > 0) {
      const planCapabilities =
        whatIPlan.entity?.capabilities?.map((c) => c.capability.toLowerCase()) || [];
      for (const cap of whatIHeard.explicit_capabilities) {
        const normalizedCap = cap.toLowerCase();
        if (!planCapabilities.includes(normalizedCap)) {
          violations.push(
            `MISSING EXPLICIT CAPABILITY: User requested "${cap}" but manifest doesn't include it`
          );
        }
      }
    }

    // Check explicit fields
    if (whatIHeard.explicit_fields && whatIHeard.explicit_fields.length > 0) {
      for (const explicitField of whatIHeard.explicit_fields) {
        // Find matching field in plan (case-insensitive)
        const planField = whatIPlan.entity?.fields?.find(
          (f) => f.name.toLowerCase() === explicitField.name.toLowerCase()
        );

        if (!planField) {
          violations.push(
            `MISSING EXPLICIT FIELD: User requested "${explicitField.name}" but it's not in manifest`
          );
          continue;
        }

        // If user specified type, it must match
        if (explicitField.type && planField.type !== explicitField.type) {
          violations.push(
            `FIELD TYPE MISMATCH: User specified "${explicitField.name}" as ${explicitField.type}, manifest has ${planField.type}`
          );
        }

        // If user specified values, they must all be present
        if (explicitField.values && explicitField.values.length > 0) {
          const planValues = planField.values || [];
          for (const val of explicitField.values) {
            const valLower = val.toLowerCase();
            if (!planValues.some((v) => v.toLowerCase() === valLower)) {
              violations.push(
                `MISSING FIELD VALUE: User specified "${val}" for ${explicitField.name}, not in manifest`
              );
            }
          }
        }
      }
    }

    return {
      valid: violations.length === 0,
      check: 'intent_fidelity',
      violations,
      severity: 'error',
    };
  }
}
