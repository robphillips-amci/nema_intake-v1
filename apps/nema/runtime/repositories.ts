// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { pool } from './database.js';
import { AssistanceRepository } from '../generated/api/repositories/AssistanceRepository.js';
import { DisasterEventRepository } from '../generated/api/repositories/DisasterEventRepository.js';
import { DisasterProgramRepository } from '../generated/api/repositories/DisasterProgramRepository.js';
import { EligibilityDeterminationRepository } from '../generated/api/repositories/EligibilityDeterminationRepository.js';
import { EligibilityRuleRepository } from '../generated/api/repositories/EligibilityRuleRepository.js';
import { IntakeApplicationRepository } from '../generated/api/repositories/IntakeApplicationRepository.js';
import { ProgramRepository } from '../generated/api/repositories/ProgramRepository.js';
import { SurvivorHouseholdRepository } from '../generated/api/repositories/SurvivorHouseholdRepository.js';
import { SurvivorRepository } from '../generated/api/repositories/SurvivorRepository.js';

export const repositories = {
  assistance: new AssistanceRepository(pool),
  disasterevent: new DisasterEventRepository(pool),
  disasterprogram: new DisasterProgramRepository(pool),
  eligibilitydetermination: new EligibilityDeterminationRepository(pool),
  eligibilityrule: new EligibilityRuleRepository(pool),
  intakeapplication: new IntakeApplicationRepository(pool),
  program: new ProgramRepository(pool),
  survivorhousehold: new SurvivorHouseholdRepository(pool),
  survivor: new SurvivorRepository(pool),
};
