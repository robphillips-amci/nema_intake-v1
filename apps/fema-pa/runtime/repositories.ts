// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { pool } from './database.js';
import { CostLineItemRepository } from '../generated/api/repositories/CostLineItemRepository.js';
import { DamageAssessmentRepository } from '../generated/api/repositories/DamageAssessmentRepository.js';
import { DocumentationRepository } from '../generated/api/repositories/DocumentationRepository.js';
import { EquipmentRepository } from '../generated/api/repositories/EquipmentRepository.js';
import { FacilityRepository } from '../generated/api/repositories/FacilityRepository.js';
import { MutualAidAgreementRepository } from '../generated/api/repositories/MutualAidAgreementRepository.js';
import { PersonnelRepository } from '../generated/api/repositories/PersonnelRepository.js';
import { PolicyRepository } from '../generated/api/repositories/PolicyRepository.js';
import { ProjectWorksheetRepository } from '../generated/api/repositories/ProjectWorksheetRepository.js';
import { SpecialConsiderationRepository } from '../generated/api/repositories/SpecialConsiderationRepository.js';

export const repositories = {
  costlineitem: new CostLineItemRepository(pool),
  damageassessment: new DamageAssessmentRepository(pool),
  documentation: new DocumentationRepository(pool),
  equipment: new EquipmentRepository(pool),
  facility: new FacilityRepository(pool),
  mutualaidagreement: new MutualAidAgreementRepository(pool),
  personnel: new PersonnelRepository(pool),
  policy: new PolicyRepository(pool),
  projectworksheet: new ProjectWorksheetRepository(pool),
  specialconsideration: new SpecialConsiderationRepository(pool),
};
