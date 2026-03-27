import type { CreateDamageAssessment } from '../../api/schemas/DamageAssessment';

export function createDamageAssessmentData(overrides?: Partial<CreateDamageAssessment>): CreateDamageAssessment {
  return {
  assessment_id: 'test-assessment_id',
  facility_id: null,
  disaster_number: 'test-disaster_number',
  assessment_date: new Date().toISOString().split('T')[0],
  assessor_name: 'test-assessor_name',
  damage_category: 'none',
  estimated_damage_cost: null,
  damage_description: 'test-damage_description',
  damage_photos: null,
  gps_coordinates: null,
  in_designated_area: false,
  preliminary_eligibility: 'eligible',
  recommended_category: 'a',
    ...overrides
  };
}

export function createDamageAssessmentList(count: number, overrides?: Partial<CreateDamageAssessment>): CreateDamageAssessment[] {
  return Array.from({ length: count }, (_, i) =>
    createDamageAssessmentData({ ...overrides })
  );
}
