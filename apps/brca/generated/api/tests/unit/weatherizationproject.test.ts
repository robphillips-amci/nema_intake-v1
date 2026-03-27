import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../../runtime/server.ts';
import { weatherizationprojectRouter } from '../../routes/weatherizationprojects.js';
import type { WeatherizationProject } from '../../schemas/WeatherizationProject.js';
import { createWeatherizationProjectData } from '../../../tests-shared/factories/weatherizationprojectFactory.js';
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
    weatherizationproject: {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe('WeatherizationProject API (Unit)', () => {
  const mockDate = new Date().toISOString();
  const mockWeatherizationProject: WeatherizationProject = {
    id: 'test-id',
    ...createWeatherizationProjectData(),
    created_at: mockDate,
    updated_at: mockDate,
    version: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/weatherizationprojects', () => {
    it('should create a new weatherizationproject', async () => {
      const data = createWeatherizationProjectData();
      vi.mocked(repositories.weatherizationproject.create).mockResolvedValue(mockWeatherizationProject);

      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send(data)
        .expect(201);

      expect(repositories.weatherizationproject.create).toHaveBeenCalledWith(expect.objectContaining(data));
      expect(response.body).toMatchObject(mockWeatherizationProject);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/weatherizationprojects')
        .send({})
        .expect(400);

      expect(response.body.error).toContain('Validation failed');
      expect(repositories.weatherizationproject.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/weatherizationprojects', () => {
    it('should return paginated list', async () => {
      const mockResult = {
        data: [mockWeatherizationProject],
        meta: { page: 1, limit: 50, total: 1, totalPages: 1 }
      };
      vi.mocked(repositories.weatherizationproject.findAll).mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/weatherizationprojects')
        .expect(200);

      expect(repositories.weatherizationproject.findAll).toHaveBeenCalled();
      expect(response.body).toMatchObject(mockResult);
    });
  });

  describe('GET /api/weatherizationprojects/:id', () => {
    it('should return single weatherizationproject', async () => {
      vi.mocked(repositories.weatherizationproject.findById).mockResolvedValue(mockWeatherizationProject);

      const response = await request(app)
        .get(`/api/weatherizationprojects/${mockWeatherizationProject.id}`)
        .expect(200);

      expect(repositories.weatherizationproject.findById).toHaveBeenCalledWith(mockWeatherizationProject.id);
      expect(response.body).toMatchObject(mockWeatherizationProject);
    });

    it('should return 404 for non-existent id', async () => {
      vi.mocked(repositories.weatherizationproject.findById).mockResolvedValue(null);

      await request(app)
        .get('/api/weatherizationprojects/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /api/weatherizationprojects/:id', () => {
    it('should update weatherizationproject', async () => {
      const updates = { project_number: 'updated value' };
      vi.mocked(repositories.weatherizationproject.update).mockResolvedValue({ ...mockWeatherizationProject, ...updates });

      const response = await request(app)
        .patch(`/api/weatherizationprojects/${mockWeatherizationProject.id}`)
        .send(updates)
        .expect(200);

      expect(repositories.weatherizationproject.update).toHaveBeenCalledWith(mockWeatherizationProject.id, undefined, expect.objectContaining(updates));
      expect(response.body).toMatchObject(updates);
    });
  });

  describe('DELETE /api/weatherizationprojects/:id', () => {
    it('should soft delete weatherizationproject', async () => {
      vi.mocked(repositories.weatherizationproject.delete).mockResolvedValue(undefined);

      await request(app)
        .delete(`/api/weatherizationprojects/${mockWeatherizationProject.id}`)
        .expect(204);

      expect(repositories.weatherizationproject.delete).toHaveBeenCalledWith(mockWeatherizationProject.id);
    });
  });

});
