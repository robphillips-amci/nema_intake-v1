/**
 * NEMA Eligibility Engine
 *
 * Public exports for the eligibility determination system.
 */

// Types
export * from './types.js';

// Operators
export { nemaOperators, calculateFPLPercent } from './operators.js';

// Engine
export {
  createNemaEligibilityEngine,
  NemaEligibilityService,
  getEligibilityService,
  type Program,
  type NemaEngineConfig,
} from './engine.js';
