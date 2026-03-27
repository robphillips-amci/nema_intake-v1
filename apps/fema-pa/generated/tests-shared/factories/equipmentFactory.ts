import type { CreateEquipment } from '../../api/schemas/Equipment';

export function createEquipmentData(overrides?: Partial<CreateEquipment>): CreateEquipment {
  return {
  equipment_id: 'test-equipment_id',
  description: 'test-description',
  make_model_year: 'test-make_model_year',
  vin_serial: 'test-vin_serial',
  fema_cost_code: 'test-fema_cost_code',
  fema_hourly_rate: null,
  ownership_status: 'owned',
  qr_tag_id: 'test-qr_tag_id',
  condition_documentation: 'test-condition_documentation',
  normal_department: 'test-normal_department',
    ...overrides
  };
}

export function createEquipmentList(count: number, overrides?: Partial<CreateEquipment>): CreateEquipment[] {
  return Array.from({ length: count }, (_, i) =>
    createEquipmentData({ ...overrides })
  );
}
