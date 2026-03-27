import type { CreateTeam } from '../../api/schemas/Team';

export function createTeamData(overrides?: Partial<CreateTeam>): CreateTeam {
  return {
  name: 'test-name',
  type: 'fire',
  leader_ref: '00000000-0000-0000-0000-000000000000',
  member_count: 0,
  location_ref: '00000000-0000-0000-0000-000000000000',
    ...overrides
  };
}

export function createTeamList(count: number, overrides?: Partial<CreateTeam>): CreateTeam[] {
  return Array.from({ length: count }, (_, i) =>
    createTeamData({ ...overrides })
  );
}
