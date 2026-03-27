/**
 * Reserved Names
 *
 * Entity and field names that cannot be used by user-defined entities.
 * These are reserved for system use or would conflict with platform internals.
 */

/**
 * Reserved entity names.
 * These names conflict with system entities or could cause confusion.
 */
export const RESERVED_ENTITY_NAMES = [
  'User',
  'Role',
  'Permission',
  'Session',
  'Token',
  'Audit',
  'Log',
  'System',
  'Admin',
  'Config',
  'Setting',
  'Entity',
  'Record',
] as const;

/**
 * Reserved field names.
 * These are managed by the platform or have special meaning.
 */
export const RESERVED_FIELD_NAMES = [
  'id',
  'created_at',
  'updated_at',
  'created_by',
  'updated_by',
  'deleted_at',
  'version',
  'sys_state',
  'sys_version',
  'sys_created_at',
  'sys_created_by',
  'sys_updated_at',
  'sys_updated_by',
] as const;

/**
 * Check if an entity name is reserved.
 */
export function isReservedEntityName(name: string): boolean {
  return RESERVED_ENTITY_NAMES.includes(name as typeof RESERVED_ENTITY_NAMES[number]);
}

/**
 * Check if a field name is reserved.
 */
export function isReservedFieldName(name: string): boolean {
  return RESERVED_FIELD_NAMES.includes(name as typeof RESERVED_FIELD_NAMES[number]);
}

/**
 * Get all reserved entity names as an array.
 */
export function getReservedEntityNames(): string[] {
  return [...RESERVED_ENTITY_NAMES];
}

/**
 * Get all reserved field names as an array.
 */
export function getReservedFieldNames(): string[] {
  return [...RESERVED_FIELD_NAMES];
}
