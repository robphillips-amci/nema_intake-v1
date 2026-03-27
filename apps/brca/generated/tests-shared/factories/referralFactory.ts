import type { CreateReferral } from '../../api/schemas/Referral';

export function createReferralData(overrides?: Partial<CreateReferral>): CreateReferral {
  return {
  referral_number: 'test-referral_number',
  referral_date: new Date().toISOString().split('T')[0],
  referred_to_organization: 'test-referred_to_organization',
  organization_contact_name: 'test-organization_contact_name',
  organization_phone: 'test-organization_phone',
  organization_email: 'test-organization_email',
  service_needed: 'test-service_needed',
  service_category: 'mental_health',
  urgency: 'routine',
  referral_method: 'phone_call',
  information_shared: 'test-information_shared',
  consent_obtained: false,
  consent_date: new Date().toISOString().split('T')[0],
  status: 'pending',
  family_followed_up: false,
  appointment_date: new Date().toISOString().split('T')[0],
  services_received: false,
  outcome: 'test-outcome',
  follow_up_date: new Date().toISOString().split('T')[0],
  notes: 'test-notes',
    ...overrides
  };
}

export function createReferralList(count: number, overrides?: Partial<CreateReferral>): CreateReferral[] {
  return Array.from({ length: count }, (_, i) =>
    createReferralData({ ...overrides })
  );
}
