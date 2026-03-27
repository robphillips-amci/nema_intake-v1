import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { teamRouter } from '../../routes/teams.js';
import type { Team } from '../../schemas/Team.js';
import { createTeamData } from '../../../tests-shared/factories/teamFactory.js';
import { repositories } from '../../../../runtime/repositories.ts';

// Mock the database pool to prevent real connections in unit tests
vi.mock('../../../../runtime/database.ts', () => ({
  pool: {
    query: vi.fn(),
    connect: vi.fn(),
    end: vi.fn(),
  },
  createPool: vi.fn(),
}));

// Mock the repositories module
vi.mock('../../../../runtime/repositories.ts', () => ({
  repositories: {
    team: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      assign: vi.fn(),
      unassign: vi.fn()
    }
  }
}));

describe('Team API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockTeam: Team = {
    id: 'test-id',
    ...createTeamData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/teams', () => {
    it('should create a new team', async () => {
      const data = createTeamData();
      vi.mocked(repositories.team.create).mockResolvedValue(mockTeam);

      const response = await request(app)
        .post('/api/teams')
        .send(data)
        .expect(201);

      expect(repositories.team.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockTeam);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/teams')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.team.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/teams', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockTeam],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.team.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/teams')
        .expect(200);

      expect(repositories.team.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/teams/:id', () => {
    it('should return single team', async () => {
      vi.mocked(repositories.team.findById).mockResolvedValue(mockTeam);

      const response = await request(app)
        .get(`/api/teams/${mockTeam.id}`)
        .expect(200);

      expect(repositories.team.findById).toHaveBeenCalledWith(mockTeam.id);
      expect(response.body).toMatchObject(mockTeam);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.team.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/teams/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/teams/:id', () => {
    it('should update team', async () => {
      const updates = { name: 'updated value' };
      vi.mocked(repositories.team.update).mockResolvedValue({ ...mockTeam, ...updates });

      const response = await request(app)
        .patch(`/api/teams/${mockTeam.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.team.update).toHaveBeenCalledWith(mockTeam.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/teams/:id', () => {
    it('should soft delete team', async () => {
      vi.mocked(repositories.team.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/teams/${mockTeam.id}`)
        .expect(204);

      expect(repositories.team.delete).toHaveBeenCalledWith(mockTeam.id);
    });
  });

});
