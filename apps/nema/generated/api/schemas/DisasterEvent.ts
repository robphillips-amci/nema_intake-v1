import { z } from 'zod';

// Full schema with all database fields
export const DisasterEventSchema = z.object({
  disaster_number: z.string(),
  disaster_name: z.string(),
  disaster_type: z.enum(['hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other']),
  state_abbr: z.string(),
  declared_counties: z.array(z.string()),
  declaration_date: z.coerce.date(),
  incident_period_start: z.coerce.date(),
  incident_period_end: z.coerce.date().nullish(),
  intake_open_date: z.coerce.date(),
  intake_close_date: z.coerce.date().nullish(),
  fema_ia_available: z.boolean(),
  sba_loans_available: z.boolean(),
  welcome_message: z.string().nullish(),
  contact_phone: z.string().nullish(),
  drc_locations: z.unknown().nullish(),
  is_active: z.boolean(),
  id: z.string().uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullish(),
  version: z.number().int(),
  state: z.string()
});

// Input schema for create operations (excludes system-generated fields)
export const CreateDisasterEventSchema = z.object({
  disaster_number: z.string(),
  disaster_name: z.string(),
  disaster_type: z.enum(['hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other']),
  state_abbr: z.string(),
  declared_counties: z.array(z.string()),
  declaration_date: z.string().date(),
  incident_period_start: z.string().date(),
  incident_period_end: z.string().date().nullish(),
  intake_open_date: z.string().date(),
  intake_close_date: z.string().date().nullish(),
  fema_ia_available: z.boolean(),
  sba_loans_available: z.boolean(),
  welcome_message: z.string().nullish(),
  contact_phone: z.string().nullish(),
  drc_locations: z.unknown().nullish(),
  is_active: z.boolean()
});

// Input schema for update operations (all fields optional, excludes system-generated fields)
// Includes version field for optimistic locking
export const UpdateDisasterEventSchema = z.object({
  disaster_number: z.string(),
  disaster_name: z.string(),
  disaster_type: z.enum(['hurricane', 'flood', 'tornado', 'wildfire', 'earthquake', 'winter_storm', 'severe_storm', 'mudslide', 'other']),
  state_abbr: z.string(),
  declared_counties: z.array(z.string()),
  declaration_date: z.string().date(),
  incident_period_start: z.string().date(),
  incident_period_end: z.string().date().nullish(),
  intake_open_date: z.string().date(),
  intake_close_date: z.string().date().nullish(),
  fema_ia_available: z.boolean(),
  sba_loans_available: z.boolean(),
  welcome_message: z.string().nullish(),
  contact_phone: z.string().nullish(),
  drc_locations: z.unknown().nullish(),
  is_active: z.boolean(),
  state: z.string(),
  version: z.number().int().optional()
}).partial();

export type DisasterEvent = z.infer<typeof DisasterEventSchema>;
export type CreateDisasterEvent = z.infer<typeof CreateDisasterEventSchema>;
export type UpdateDisasterEvent = z.infer<typeof UpdateDisasterEventSchema>;
