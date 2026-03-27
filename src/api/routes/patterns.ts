import { Router, type Request, type Response } from 'express';
import type { AppContainer } from '../../container.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to patterns directory
const PATTERNS_DIR = path.resolve(__dirname, '../../../patterns');

// Load all patterns from filesystem
function loadPatternsFromFilesystem(): any[] {
  if (!fs.existsSync(PATTERNS_DIR)) {
    return [];
  }

  const files = fs.readdirSync(PATTERNS_DIR).filter((f) => f.endsWith('.json'));
  const patterns: any[] = [];

  for (const file of files) {
    try {
      const filePath = path.join(PATTERNS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const pattern = JSON.parse(content);

      // Transform to match TypeScript interface
      const transformed = {
        ...pattern,
        category: pattern.type || 'capability', // Use type as category fallback
        fields_added: pattern.fieldsAdded || pattern.fields_added, // Support both formats
      };

      // Remove old camelCase field if present
      delete transformed.fieldsAdded;

      patterns.push(transformed);
    } catch (error) {
      console.error(`Error loading pattern ${file}:`, error);
    }
  }

  return patterns;
}

export function createPatternRoutes(container: AppContainer): Router {
  const router = Router();

  // GET /api/patterns - Get all patterns
  router.get('/', async (_req: Request, res: Response) => {
    try {
      const patterns = loadPatternsFromFilesystem();
      res.json({
        patterns,
        count: patterns.length
      });
    } catch (error) {
      console.error('Error fetching patterns:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch patterns'
        }
      });
    }
  });

  // GET /api/patterns/:id - Get a specific pattern
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const patterns = loadPatternsFromFilesystem();
      const pattern = patterns.find(p => p.id === req.params.id);

      if (!pattern) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pattern not found'
          }
        });
      }

      res.json(pattern);
    } catch (error) {
      console.error('Error fetching pattern:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch pattern'
        }
      });
    }
  });

  return router;
}
