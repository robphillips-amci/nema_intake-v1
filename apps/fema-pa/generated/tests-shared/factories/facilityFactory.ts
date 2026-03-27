import type { CreateFacility } from '../../api/schemas/Facility';

export function createFacilityData(overrides?: Partial<CreateFacility>): CreateFacility {
  return {
  facility_id: 'test-facility_id',
  facility_name: 'test-facility_name',
  address: 'test-address',
  gps_coordinates: null,
  year_built: 0,
  facility_type: 'building',
  replacement_value: null,
  insurance_carrier: 'test-insurance_carrier',
  insurance_coverage_amount: null,
  has_flood_insurance: false,
  flood_zone: 'test-flood_zone',
  in_sfha: false,
  historic_register_status: 'listed',
  historic_register_id: 'test-historic_register_id',
  pre_disaster_photos: null,
    ...overrides
  };
}

export function createFacilityList(count: number, overrides?: Partial<CreateFacility>): CreateFacility[] {
  return Array.from({ length: count }, (_, i) =>
    createFacilityData({ ...overrides })
  );
}
