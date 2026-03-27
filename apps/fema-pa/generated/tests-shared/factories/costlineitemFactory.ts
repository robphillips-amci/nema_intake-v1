import type { CreateCostLineItem } from '../../api/schemas/CostLineItem';

export function createCostLineItemData(overrides?: Partial<CreateCostLineItem>): CreateCostLineItem {
  return {
  project_worksheet_id: null,
  cost_type: 'labor',
  description: 'test-description',
  quantity: null,
  unit: 'test-unit',
  unit_cost: null,
  total_cost: null,
  personnel_id: null,
  equipment_id: null,
  date_of_work: new Date().toISOString().split('T')[0],
    ...overrides
  };
}

export function createCostLineItemList(count: number, overrides?: Partial<CreateCostLineItem>): CreateCostLineItem[] {
  return Array.from({ length: count }, (_, i) =>
    createCostLineItemData({ ...overrides })
  );
}
