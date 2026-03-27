import type { TemplateParameter } from './types.js';

export class ParameterResolver {
  constructor(private parameters: Record<string, TemplateParameter>) {}

  resolve(userInputs: Record<string, any>): Record<string, any> {
    const resolved: Record<string, any> = {};

    for (const [name, param] of Object.entries(this.parameters)) {
      const value = userInputs[name] !== undefined ? userInputs[name] : param.default;

      // Validate and convert value
      const validatedValue = this.validateAndConvert(name, param, value);
      resolved[name] = validatedValue;
    }

    return resolved;
  }

  private validateAndConvert(name: string, param: TemplateParameter, value: any): any {
    // Handle special values
    if (param.type === 'datetime' && value === 'now') {
      return new Date().toISOString();
    }

    // Type validation
    switch (param.type) {
      case 'number':
        if (typeof value !== 'number') {
          throw new Error(`Parameter '${name}' must be a number`);
        }
        break;

      case 'integer':
        if (typeof value !== 'number' || !Number.isInteger(value)) {
          throw new Error(`Parameter '${name}' must be an integer`);
        }
        break;

      case 'boolean':
        if (typeof value !== 'boolean') {
          throw new Error(`Parameter '${name}' must be a boolean`);
        }
        break;

      case 'string':
        if (typeof value !== 'string') {
          throw new Error(`Parameter '${name}' must be a string`);
        }
        break;

      case 'enum':
        if (!param.values || !param.values.includes(value)) {
          throw new Error(`Parameter '${name}' must be one of: ${param.values?.join(', ')}`);
        }
        break;
    }

    // Range validation
    if (param.min !== undefined && param.max !== undefined) {
      if (value < param.min || value > param.max) {
        throw new Error(`Parameter '${name}' must be between ${param.min} and ${param.max}`);
      }
    } else if (param.min !== undefined && value < param.min) {
      throw new Error(`Parameter '${name}' must be at least ${param.min}`);
    } else if (param.max !== undefined && value > param.max) {
      throw new Error(`Parameter '${name}' must be at most ${param.max}`);
    }

    return value;
  }
}
