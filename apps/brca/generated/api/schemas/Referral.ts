import { z } from 'zod';

// Full schema with all database fields
export const ReferralSchema = z.object({
  referral_number: z.string(),
  referral_date: z.coerce.date(),
  referred_to_organization: z.string(),
  organization_contact_name: z.string().nullish(),
  organization_phone: z.string().nullish(),
  organization_email: z.string().nullish(),
  service_needed: z.string(),
  service_category: z.enum(['mental_health', 'domestic_violence', 'substance_abuse', 'legal_aid', 'healthcare', 'food_pantry', 'clothing', 'job_training', 'housing', 'utility_assistance', 'transportation', 'disability_services', 'other']),
  urgency: z.enum(['routine', 'soon', 'urgent', 'emergency']),
  referral_method: z.enum(['phone_call', 'email', 'fax', 'warm_handoff', 'letter', 'online_form']),
  information_shared: z.string().nullish(),
  consent_obtained: z.boolean(),
  consent_date: z.coerce.date().nullish(),
  status: z.enum(['pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up']),
  family_followed_up: z.boolean().nullish(),
  appointment_date: z.coerce.date().nullish(),
  services_received: z.boolean().nullish(),
  outcome: z.string().nullish(),
  follow_up_date: z.coerce.date().nullish(),
  notes: z.string().nullish(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateReferralSchema = z.object({
  referral_number: z.string(),
  referral_date: z.string().date(),
  referred_to_organization: z.string(),
  organization_contact_name: z.string().nullish(),
  organization_phone: z.string().nullish(),
  organization_email: z.string().nullish(),
  service_needed: z.string(),
  service_category: z.enum(['mental_health', 'domestic_violence', 'substance_abuse', 'legal_aid', 'healthcare', 'food_pantry', 'clothing', 'job_training', 'housing', 'utility_assistance', 'transportation', 'disability_services', 'other']),
  urgency: z.enum(['routine', 'soon', 'urgent', 'emergency']),
  referral_method: z.enum(['phone_call', 'email', 'fax', 'warm_handoff', 'letter', 'online_form']),
  information_shared: z.string().nullish(),
  consent_obtained: z.boolean(),
  consent_date: z.string().date().nullish(),
  status: z.enum(['pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up']),
  family_followed_up: z.boolean().nullish(),
  appointment_date: z.string().date().nullish(),
  services_received: z.boolean().nullish(),
  outcome: z.string().nullish(),
  follow_up_date: z.string().date().nullish(),
  notes: z.string().nullish()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateReferralSchema = z.object({
  referral_number: z.string(),
  referral_date: z.string().date(),
  referred_to_organization: z.string(),
  organization_contact_name: z.string().nullish(),
  organization_phone: z.string().nullish(),
  organization_email: z.string().nullish(),
  service_needed: z.string(),
  service_category: z.enum(['mental_health', 'domestic_violence', 'substance_abuse', 'legal_aid', 'healthcare', 'food_pantry', 'clothing', 'job_training', 'housing', 'utility_assistance', 'transportation', 'disability_services', 'other']),
  urgency: z.enum(['routine', 'soon', 'urgent', 'emergency']),
  referral_method: z.enum(['phone_call', 'email', 'fax', 'warm_handoff', 'letter', 'online_form']),
  information_shared: z.string().nullish(),
  consent_obtained: z.boolean(),
  consent_date: z.string().date().nullish(),
  status: z.enum(['pending', 'contacted_agency', 'family_contacted_agency', 'appointment_scheduled', 'services_received', 'declined_by_family', 'agency_unable_to_serve', 'no_follow_up']),
  family_followed_up: z.boolean().nullish(),
  appointment_date: z.string().date().nullish(),
  services_received: z.boolean().nullish(),
  outcome: z.string().nullish(),
  follow_up_date: z.string().date().nullish(),
  notes: z.string().nullish(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type Referral = z.infer<typeof ReferralSchema>;
export type CreateReferral = z.infer<typeof CreateReferralSchema>;
export type UpdateReferral = z.infer<typeof UpdateReferralSchema>;
