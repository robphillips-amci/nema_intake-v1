import { Router, type Request, type Response, type NextFunction } from 'express';
import { executeCapabilities, applyModifications, validateStateTransition } from '../../core/engine/executor.js';
import { createApiError, isDatabaseEnabled } from '../server.js';
import { getManifest } from './manifests.js';
import type { ExecutionTrace } from '../../core/schema/trace.js';
import * as recordDb from '../../infrastructure/storage/records.js';
import * as traceDb from '../../infrastructure/storage/traces.js';

const router = Router();

// In-memory stores (used when database is not configured)
interface StoredRecord {
  id: string;
  entity: string;
  namespace: string;
  state: string;
  data: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const recordStore = new Map<string, StoredRecord>();
const traceStore = new Map<string, ExecutionTrace[]>();

function generateId(): string {
  return crypto.randomUUID();
}

// Helper to get user from request (simplified - would use auth middleware)
function getUser(req: Request): { id: string; roles: string[] } | undefined {
  const userId = req.headers['x-user-id'] as string;
  const roles = (req.headers['x-user-roles'] as string)?.split(',') || ['user'];
  return userId ? { id: userId, roles } : undefined;
}

// List records
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { namespace, entity, state, limit = '50', offset = '0' } = req.query;
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);

    if (isDatabaseEnabled()) {
      const records = await recordDb.listRecords({
        namespace: namespace as string,
        entityName: entity as string,
        state: state as string,
        limit: limitNum,
        offset: offsetNum,
      });
      const total = await recordDb.countRecords({
        namespace: namespace as string,
        entityName: entity as string,
        state: state as string,
      });

      return res.json({
        records: records.map(r => ({
          id: r.id,
          entity: r.entityName,
          namespace: r.namespace,
          state: r.state,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
        total,
        limit: limitNum,
        offset: offsetNum,
      });
    }

    // In-memory fallback
    let records = Array.from(recordStore.values());

    // Filter
    if (namespace) records = records.filter(r => r.namespace === namespace);
    if (entity) records = records.filter(r => r.entity === entity);
    if (state) records = records.filter(r => r.state === state);

    // Paginate
    const total = records.length;
    records = records.slice(offsetNum, offsetNum + limitNum);

    res.json({
      records: records.map(r => ({
        id: r.id,
        entity: r.entity,
        namespace: r.namespace,
        state: r.state,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
      total,
      limit: limitNum,
      offset: offsetNum,
    });
  } catch (error) {
    next(error);
  }
});

// Get record by ID
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (isDatabaseEnabled()) {
      const record = await recordDb.getRecordById(req.params.id as string);
      if (!record) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
      return res.json({
        id: record.id,
        entity: record.entityName,
        namespace: record.namespace,
        state: record.state,
        data: record.data,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      });
    }

    // In-memory fallback
    const record = recordStore.get(req.params.id as string);

    if (!record) {
      return next(createApiError('Record not found', 404, 'NOT_FOUND'));
    }

    res.json(record);
  } catch (error) {
    next(error);
  }
});

// Create record
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { namespace, entity, data } = req.body;

    if (!namespace || !entity) {
      return next(createApiError('namespace and entity are required', 400, 'VALIDATION_ERROR'));
    }

    const manifest = await getManifest(namespace, entity);
    if (!manifest) {
      return next(createApiError(`Manifest not found: ${namespace}:${entity}`, 404, 'MANIFEST_NOT_FOUND'));
    }

    const recordId = generateId();
    const initialState = manifest.lifecycle?.initial || 'created';
    const user = getUser(req);

    // Execute capabilities
    const result = executeCapabilities({
      manifest,
      recordId,
      recordData: data || {},
      event: 'create',
      user,
    });

    if (!result.success) {
      return next(createApiError(
        `Capability execution failed: ${result.errors.join(', ')}`,
        400,
        'CAPABILITY_ERROR'
      ));
    }

    // Apply modifications and store
    const finalData = applyModifications(data || {}, result.modifications);
    const now = new Date();

    if (isDatabaseEnabled()) {
      const dbRecord = await recordDb.createRecord({
        entityName: entity,
        namespace,
        state: initialState,
        data: finalData,
        createdBy: user?.id,
      });

      // Store trace
      await traceDb.saveTrace(result.trace);

      return res.status(201).json({
        record: {
          id: dbRecord.id,
          entity: dbRecord.entityName,
          namespace: dbRecord.namespace,
          state: dbRecord.state,
          data: dbRecord.data,
          createdAt: dbRecord.createdAt,
          updatedAt: dbRecord.updatedAt,
        },
        trace: {
          id: result.trace.id,
          event: result.trace.event,
          summary: result.trace.summary,
          entryCount: result.trace.entries.length,
        },
      });
    }

    // In-memory fallback
    const record: StoredRecord = {
      id: recordId,
      entity,
      namespace,
      state: initialState,
      data: finalData,
      createdAt: now,
      updatedAt: now,
    };

    recordStore.set(recordId, record);

    // Store trace
    if (!traceStore.has(recordId)) {
      traceStore.set(recordId, []);
    }
    traceStore.get(recordId)!.push(result.trace);

    res.status(201).json({
      record,
      trace: {
        id: result.trace.id,
        event: result.trace.event,
        summary: result.trace.summary,
        entryCount: result.trace.entries.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update record
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.id as string;

    let record: StoredRecord | null = null;
    let dbRecord: recordDb.StoredRecord | null = null;

    if (isDatabaseEnabled()) {
      dbRecord = await recordDb.getRecordById(recordId);
      if (!dbRecord) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
      record = {
        id: dbRecord.id,
        entity: dbRecord.entityName,
        namespace: dbRecord.namespace,
        state: dbRecord.state || 'created',
        data: dbRecord.data,
        createdAt: dbRecord.createdAt,
        updatedAt: dbRecord.updatedAt,
      };
    } else {
      record = recordStore.get(recordId) || null;
      if (!record) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
    }

    const manifest = await getManifest(record.namespace, record.entity);
    if (!manifest) {
      return next(createApiError('Manifest not found for record', 500, 'MANIFEST_NOT_FOUND'));
    }

    const { data } = req.body;
    if (!data || typeof data !== 'object') {
      return next(createApiError('data object is required', 400, 'VALIDATION_ERROR'));
    }

    const user = getUser(req);
    const newData = { ...record.data, ...data };

    // Execute capabilities
    const result = executeCapabilities({
      manifest,
      recordId: record.id,
      recordData: newData,
      previousData: record.data,
      event: 'update',
      user,
    });

    if (!result.success) {
      return next(createApiError(
        `Capability execution failed: ${result.errors.join(', ')}`,
        400,
        'CAPABILITY_ERROR'
      ));
    }

    // Apply modifications and store
    const finalData = applyModifications(newData, result.modifications);

    if (isDatabaseEnabled()) {
      const updatedRecord = await recordDb.updateRecord(recordId, finalData, user?.id);
      await traceDb.saveTrace(result.trace);

      return res.json({
        record: {
          id: updatedRecord!.id,
          entity: updatedRecord!.entityName,
          namespace: updatedRecord!.namespace,
          state: updatedRecord!.state,
          data: updatedRecord!.data,
          createdAt: updatedRecord!.createdAt,
          updatedAt: updatedRecord!.updatedAt,
        },
        trace: {
          id: result.trace.id,
          event: result.trace.event,
          summary: result.trace.summary,
          entryCount: result.trace.entries.length,
        },
      });
    }

    // In-memory fallback
    record.data = finalData;
    record.updatedAt = new Date();

    // Store trace
    traceStore.get(record.id)!.push(result.trace);

    res.json({
      record,
      trace: {
        id: result.trace.id,
        event: result.trace.event,
        summary: result.trace.summary,
        entryCount: result.trace.entries.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Transition record state
router.post('/:id/transition', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.id as string;

    let record: StoredRecord | null = null;

    if (isDatabaseEnabled()) {
      const dbRecord = await recordDb.getRecordById(recordId);
      if (!dbRecord) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
      record = {
        id: dbRecord.id,
        entity: dbRecord.entityName,
        namespace: dbRecord.namespace,
        state: dbRecord.state || 'created',
        data: dbRecord.data,
        createdAt: dbRecord.createdAt,
        updatedAt: dbRecord.updatedAt,
      };
    } else {
      record = recordStore.get(recordId) || null;
      if (!record) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
    }

    const manifest = await getManifest(record.namespace, record.entity);
    if (!manifest) {
      return next(createApiError('Manifest not found for record', 500, 'MANIFEST_NOT_FOUND'));
    }

    const { state: toState } = req.body;
    if (!toState) {
      return next(createApiError('state is required', 400, 'VALIDATION_ERROR'));
    }

    // Validate transition
    const validation = validateStateTransition(manifest, record.data, record.state, toState);
    if (!validation.valid) {
      return next(createApiError(
        `Invalid transition: ${validation.errors.join(', ')}`,
        400,
        'INVALID_TRANSITION'
      ));
    }

    const user = getUser(req);
    const previousState = record.state;

    // Execute capabilities
    const result = executeCapabilities({
      manifest,
      recordId: record.id,
      recordData: record.data,
      event: 'stateChange',
      user,
      fromState: record.state,
      toState,
    });

    if (!result.success) {
      return next(createApiError(
        `Capability execution failed: ${result.errors.join(', ')}`,
        400,
        'CAPABILITY_ERROR'
      ));
    }

    // Apply modifications and update state
    const finalData = applyModifications(record.data, result.modifications);

    if (isDatabaseEnabled()) {
      const updatedRecord = await recordDb.updateRecordWithState(recordId, finalData, toState, user?.id);
      await traceDb.saveTrace(result.trace);

      return res.json({
        record: {
          id: updatedRecord!.id,
          entity: updatedRecord!.entityName,
          namespace: updatedRecord!.namespace,
          state: updatedRecord!.state,
          data: updatedRecord!.data,
          createdAt: updatedRecord!.createdAt,
          updatedAt: updatedRecord!.updatedAt,
        },
        transition: {
          from: previousState,
          to: toState,
        },
        trace: {
          id: result.trace.id,
          event: result.trace.event,
          summary: result.trace.summary,
          entryCount: result.trace.entries.length,
        },
      });
    }

    // In-memory fallback
    record.data = finalData;
    record.state = toState;
    record.updatedAt = new Date();

    // Store trace
    traceStore.get(record.id)!.push(result.trace);

    res.json({
      record,
      transition: {
        from: previousState,
        to: toState,
      },
      trace: {
        id: result.trace.id,
        event: result.trace.event,
        summary: result.trace.summary,
        entryCount: result.trace.entries.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete record
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.id as string;

    let record: StoredRecord | null = null;

    if (isDatabaseEnabled()) {
      const dbRecord = await recordDb.getRecordById(recordId);
      if (!dbRecord) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
      record = {
        id: dbRecord.id,
        entity: dbRecord.entityName,
        namespace: dbRecord.namespace,
        state: dbRecord.state || 'created',
        data: dbRecord.data,
        createdAt: dbRecord.createdAt,
        updatedAt: dbRecord.updatedAt,
      };
    } else {
      record = recordStore.get(recordId) || null;
      if (!record) {
        return next(createApiError('Record not found', 404, 'NOT_FOUND'));
      }
    }

    const manifest = await getManifest(record.namespace, record.entity);
    const user = getUser(req);

    // Execute delete capabilities if manifest exists
    if (manifest) {
      const result = executeCapabilities({
        manifest,
        recordId: record.id,
        recordData: record.data,
        event: 'delete',
        user,
      });

      if (!result.success) {
        return next(createApiError(
          `Capability execution failed: ${result.errors.join(', ')}`,
          400,
          'CAPABILITY_ERROR'
        ));
      }
    }

    if (isDatabaseEnabled()) {
      // Note: traces are deleted via CASCADE when record is deleted
      await recordDb.deleteRecord(recordId);
    } else {
      recordStore.delete(recordId);
      traceStore.delete(recordId);
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Export trace store for trace routes
export async function getTracesForRecord(recordId: string): Promise<ExecutionTrace[]> {
  if (isDatabaseEnabled()) {
    const traces = await traceDb.getTracesForRecord(recordId);
    // Convert StoredTrace to ExecutionTrace format
    return traces.map(t => ({
      id: t.id,
      recordId: t.recordId || recordId,
      entityName: t.entityName,
      namespace: t.namespace,
      event: t.event,
      timestamp: t.timestamp,
      entries: t.entries,
      durationMs: t.durationMs || undefined,
      userId: t.userId || undefined,
      summary: t.summary || undefined,
    }));
  }
  return traceStore.get(recordId) || [];
}

export async function getAllTraces(): Promise<Map<string, ExecutionTrace[]>> {
  if (isDatabaseEnabled()) {
    // For database mode, we don't return all traces as a Map
    // Instead, traces should be queried via the trace routes
    // This function is kept for in-memory compatibility
    const traces = await traceDb.listTraces({ limit: 1000 });
    const traceMap = new Map<string, ExecutionTrace[]>();
    for (const t of traces) {
      const recordId = t.recordId || 'unknown';
      if (!traceMap.has(recordId)) {
        traceMap.set(recordId, []);
      }
      traceMap.get(recordId)!.push({
        id: t.id,
        recordId: t.recordId || 'unknown',
        entityName: t.entityName,
        namespace: t.namespace,
        event: t.event,
        timestamp: t.timestamp,
        entries: t.entries,
        durationMs: t.durationMs || undefined,
        userId: t.userId || undefined,
        summary: t.summary || undefined,
      });
    }
    return traceMap;
  }
  return traceStore;
}

export { router as recordRoutes };
