import { faker } from '@faker-js/faker';

/**
 * Weighted random selection
 */
export function weighted<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let random = Math.random() * total;

  for (const [value, weight] of entries) {
    random -= weight;
    if (random <= 0) return value;
  }

  return entries[entries.length - 1][0];
}

/**
 * Generate coordinates near a center point
 */
export function nearPoint(centerLat: number, centerLng: number, radiusKm: number): [number, number] {
  const radiusDegrees = radiusKm / 111; // ~111km per degree
  const angle = Math.random() * 2 * Math.PI;
  const distance = Math.random() * radiusDegrees;

  return [
    centerLat + distance * Math.cos(angle),
    centerLng + distance * Math.sin(angle)
  ];
}

/**
 * Evaluate faker expression
 * Examples: "{{lorem.word}}", "{{number.int({ min: 1, max: 10 })}}"
 */
export function evaluateFakerExpression(expression: string): any {
  // If not a template expression, return as-is
  if (!expression.startsWith('{{') || !expression.endsWith('}}')) {
    return expression;
  }

  // Extract faker call
  const fakerCall = expression.slice(2, -2).trim();

  try {
    // Safely evaluate faker expression
    // eslint-disable-next-line no-new-func
    return new Function('faker', `return faker.${fakerCall}`)(faker);
  } catch (error) {
    console.warn(`Failed to evaluate faker expression: ${expression}`, error);
    return expression;
  }
}

/**
 * Correlated value generation (e.g., cost based on damage severity)
 */
export function correlatedCost(category: string): number {
  const baseCosts: Record<string, number> = {
    'none': 0,
    'minor': 5000,
    'major': 50000,
    'destroyed': 500000
  };

  const base = baseCosts[category] || 10000;
  const variance = base * 0.3; // ±30%

  return base + (Math.random() * variance * 2 - variance);
}

/**
 * Lookup value from entity array
 */
export function lookupFromEntity(entityArray: any[], id: any, field: string): any {
  const entity = entityArray.find(e => e.id === id);
  return entity ? entity[field] : null;
}
