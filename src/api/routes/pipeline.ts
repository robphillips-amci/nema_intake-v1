import { Router, type Request, type Response } from 'express';
import type { AppContainer } from '../../container.js';

// Mock pipeline data
const mockPipelines = [
  {
    id: 'pipeline-1',
    manifestId: 'manifest-1',
    stage: 'review',
    status: 'pending',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    air: {
      what_i_heard: 'Create an Incident entity for emergency management',
      what_i_plan: {
        entity: {
          name: 'Incident',
          namespace: 'emergency-mgmt',
          fields: [
            { name: 'title', type: 'string', required: true },
            { name: 'description', type: 'text', required: true },
            { name: 'severity', type: 'string', required: true }
          ]
        }
      }
    }
  }
];

export function createPipelineRoutes(container: AppContainer): Router {
  const router = Router();

  // GET /api/pipeline - Get all pipelines or filter by stage
  router.get('/', async (req: Request, res: Response) => {
    try {
      const stage = req.query.stage as string | undefined;

      let pipelines = mockPipelines;

      // Filter by stage if provided
      if (stage) {
        pipelines = pipelines.filter(p => p.stage === stage);
      }

      res.json({
        pipelines,
        count: pipelines.length
      });
    } catch (error) {
      console.error('Error fetching pipelines:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch pipelines'
        }
      });
    }
  });

  // GET /api/pipeline/:id - Get a specific pipeline
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const pipeline = mockPipelines.find(p => p.id === req.params.id);

      if (!pipeline) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pipeline not found'
          }
        });
      }

      res.json(pipeline);
    } catch (error) {
      console.error('Error fetching pipeline:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch pipeline'
        }
      });
    }
  });

  return router;
}
