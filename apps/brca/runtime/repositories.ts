// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { pool } from './database.js';
import { ApplicationRepository } from '../generated/api/repositories/ApplicationRepository.js';
import { ChildcareEnrollmentRepository } from '../generated/api/repositories/ChildcareEnrollmentRepository.js';
import { DocumentRepository } from '../generated/api/repositories/DocumentRepository.js';
import { EligibilityDeterminationRepository } from '../generated/api/repositories/EligibilityDeterminationRepository.js';
import { EligibilityRuleRepository } from '../generated/api/repositories/EligibilityRuleRepository.js';
import { EnrollmentRepository } from '../generated/api/repositories/EnrollmentRepository.js';
import { FamilyCaseRepository } from '../generated/api/repositories/FamilyCaseRepository.js';
import { HouseholdRepository } from '../generated/api/repositories/HouseholdRepository.js';
import { PersonRepository } from '../generated/api/repositories/PersonRepository.js';
import { ProgramRepository } from '../generated/api/repositories/ProgramRepository.js';
import { ReferralRepository } from '../generated/api/repositories/ReferralRepository.js';
import { ServiceRepository } from '../generated/api/repositories/ServiceRepository.js';
import { TaskRepository } from '../generated/api/repositories/TaskRepository.js';
import { VolunteerRepository } from '../generated/api/repositories/VolunteerRepository.js';
import { WeatherizationProjectRepository } from '../generated/api/repositories/WeatherizationProjectRepository.js';

export const repositories = {
  application: new ApplicationRepository(pool),
  childcareenrollment: new ChildcareEnrollmentRepository(pool),
  document: new DocumentRepository(pool),
  eligibilitydetermination: new EligibilityDeterminationRepository(pool),
  eligibilityrule: new EligibilityRuleRepository(pool),
  enrollment: new EnrollmentRepository(pool),
  familycase: new FamilyCaseRepository(pool),
  household: new HouseholdRepository(pool),
  person: new PersonRepository(pool),
  program: new ProgramRepository(pool),
  referral: new ReferralRepository(pool),
  service: new ServiceRepository(pool),
  task: new TaskRepository(pool),
  volunteer: new VolunteerRepository(pool),
  weatherizationproject: new WeatherizationProjectRepository(pool),
};
