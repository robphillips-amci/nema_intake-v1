import { describe, it, expect } from 'vitest';
import {
  weighted,
  nearPoint,
  evaluateFakerExpression
} from '../../../src/generation/mock-data/faker-helpers.js';

describe('Faker Helpers', () => {
  describe('weighted', () => {
    it('should select from weighted distribution', () => {
      const weights = { low: 1, medium: 2, high: 3 };
      const results: Record<string, number> = { low: 0, medium: 0, high: 0 };

      // Run 1000 times to test distribution
      for (let i = 0; i < 1000; i++) {
        const result = weighted(weights);
        results[result]++;
      }

      // High should appear most frequently
      expect(results.high).toBeGreaterThan(results.medium);
      expect(results.medium).toBeGreaterThan(results.low);
    });
  });

  describe('nearPoint', () => {
    it('should generate coordinates near center point', () => {
      const centerLat = 29.76;
      const centerLng = -95.37;
      const radiusKm = 10;

      const [lat, lng] = nearPoint(centerLat, centerLng, radiusKm);

      // Should be within ~10km (roughly 0.09 degrees)
      expect(Math.abs(lat - centerLat)).toBeLessThan(0.1);
      expect(Math.abs(lng - centerLng)).toBeLessThan(0.1);
    });
  });

  describe('evaluateFakerExpression', () => {
    it('should evaluate simple faker expression', () => {
      const result = evaluateFakerExpression('{{lorem.word}}');

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should evaluate faker expression with parameters', () => {
      const result = evaluateFakerExpression('{{number.int({ min: 1, max: 10 })}}');

      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(10);
    });

    it('should handle non-expression strings', () => {
      const result = evaluateFakerExpression('seed-user-001');

      expect(result).toBe('seed-user-001');
    });
  });
});
