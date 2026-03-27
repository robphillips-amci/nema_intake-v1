export interface TemplateParameter {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'date' | 'datetime' | 'enum';
  default?: any;
  description?: string;
  values?: string[];  // For enum type
  min?: number;
  max?: number;
}

export interface DistributionConfig {
  type: 'radius' | 'bbox' | 'density-gradient' | 'timeline' | 'sequential' | 'burst';
  center?: [number, number];
  radius?: number;
  maxRadius?: number;
  falloff?: 'linear' | 'exponential';
  startDate?: string;
  endDate?: string;
  field?: string;
}

export interface EntityConfig {
  count?: number | string;  // Number or template expression
  strategy?: 'many-to-many' | 'one-to-many' | 'one-to-one' | 'percent-of-parent' | 'per-entity';
  perIncident?: { min: number; max: number };
  perHousehold?: { min: number; max: number };
  coverage?: number;  // For percent-of-parent
  matchOn?: string;  // Foreign key field
  foreignKey?: string;
  distribution?: DistributionConfig;
  overrides?: Record<string, any>;
  conditionalFields?: ConditionalField[];
  nestedArrays?: Record<string, NestedArrayConfig>;
}

export interface ConditionalField {
  condition: string;
  fields: Record<string, any>;
}

export interface NestedArrayConfig {
  count: { min: number; max: number };
  fields: Record<string, any>;
}

export interface MockDataTemplate {
  name: string;
  description: string;
  version?: string;
  parameters?: Record<string, TemplateParameter>;
  entities: Record<string, EntityConfig>;
  performance?: {
    batchSize?: number;
    parallelization?: boolean;
  };
}
