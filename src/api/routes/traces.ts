import { Router, type Request, type Response, type NextFunction } from 'express';
import { createApiError, isDatabaseEnabled } from '../server.js';
import { getTracesForRecord, getAllTraces } from './records.js';
import * as traceDb from '../../infrastructure/storage/traces.js';

const router = Router();

// List all traces
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { entity, event, capability, limit = '50', offset = '0' } = req.query;
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);

    if (isDatabaseEnabled()) {
      // Use database query with filtering
      let traces = await traceDb.listTraces({
        entityName: entity as string,
        event: event as string,
        limit: capability ? undefined : limitNum + offsetNum, // Get more if we need to filter by capability
        offset: capability ? undefined : offsetNum,
      });

      // Filter by capability if specified (database doesn't support this directly in simple query)
      if (capability) {
        traces = traces.filter(t =>
          t.entries.some(e => e.capability === capability)
        );
        const total = traces.length;
        traces = traces.slice(offsetNum, offsetNum + limitNum);
        return res.json({
          traces: traces.map(t => ({
            id: t.id,
            recordId: t.recordId,
            entityName: t.entityName,
            event: t.event,
            timestamp: t.timestamp,
            durationMs: t.durationMs,
            summary: t.summary,
            entryCount: t.entries.length,
          })),
          total,
          limit: limitNum,
          offset: offsetNum,
        });
      }

      return res.json({
        traces: traces.map(t => ({
          id: t.id,
          recordId: t.recordId,
          entityName: t.entityName,
          event: t.event,
          timestamp: t.timestamp,
          durationMs: t.durationMs,
          summary: t.summary,
          entryCount: t.entries.length,
        })),
        total: traces.length,
        limit: limitNum,
        offset: offsetNum,
      });
    }

    // In-memory fallback
    const allTraces = await getAllTraces();

    // Flatten all traces
    let traces = Array.from(allTraces.entries()).flatMap(([recordId, recordTraces]) =>
      recordTraces.map(trace => ({ ...trace, recordId }))
    );

    // Filter
    if (entity) {
      traces = traces.filter(t => t.entityName === entity);
    }
    if (event) {
      traces = traces.filter(t => t.event === event);
    }
    if (capability) {
      traces = traces.filter(t =>
        t.entries.some(e => e.capability === capability)
      );
    }

    // Sort by timestamp descending
    traces.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Paginate
    const total = traces.length;
    traces = traces.slice(offsetNum, offsetNum + limitNum);

    res.json({
      traces: traces.map(t => ({
        id: t.id,
        recordId: t.recordId,
        entityName: t.entityName,
        event: t.event,
        timestamp: t.timestamp,
        durationMs: t.durationMs,
        summary: t.summary,
        entryCount: t.entries.length,
      })),
      total,
      limit: limitNum,
      offset: offsetNum,
    });
  } catch (error) {
    next(error);
  }
});

// Get traces for a specific record
router.get('/record/:recordId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.recordId as string;
    const traces = await getTracesForRecord(recordId);

    res.json({
      recordId,
      traces: traces.map(t => ({
        id: t.id,
        event: t.event,
        timestamp: t.timestamp,
        durationMs: t.durationMs,
        summary: t.summary,
        entryCount: t.entries.length,
      })),
      count: traces.length,
    });
  } catch (error) {
    next(error);
  }
});

// Get specific trace by ID
router.get('/:traceId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const traceId = req.params.traceId as string;

    if (isDatabaseEnabled()) {
      const trace = await traceDb.getTraceById(traceId);
      if (trace) {
        return res.json({
          id: trace.id,
          recordId: trace.recordId,
          entityName: trace.entityName,
          namespace: trace.namespace,
          event: trace.event,
          timestamp: trace.timestamp,
          entries: trace.entries,
          durationMs: trace.durationMs,
          userId: trace.userId,
          summary: trace.summary,
        });
      }
      return next(createApiError('Trace not found', 404, 'NOT_FOUND'));
    }

    // In-memory fallback
    const allTraces = await getAllTraces();

    for (const [recordId, recordTraces] of allTraces) {
      const trace = recordTraces.find(t => t.id === traceId);
      if (trace) {
        return res.json({
          ...trace,
          recordId,
        });
      }
    }

    next(createApiError('Trace not found', 404, 'NOT_FOUND'));
  } catch (error) {
    next(error);
  }
});

// Query: Why was a capability skipped/activated for a record?
router.get('/why/:recordId/:capability', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.recordId as string;
    const capability = req.params.capability as string;
    const traces = await getTracesForRecord(recordId);

    if (traces.length === 0) {
      return next(createApiError('No traces found for record', 404, 'NOT_FOUND'));
    }

    // Find all entries related to this capability across all traces
    const capabilityEntries = traces.flatMap(trace =>
      trace.entries
        .filter(e => e.capability === capability)
        .map(entry => ({
          traceId: trace.id,
          event: trace.event,
          traceTimestamp: trace.timestamp,
          entryTimestamp: entry.timestamp,
          type: entry.type,
          capability: entry.capability,
          detail: entry.detail,
          condition: entry.condition,
          action: entry.action,
        }))
    );

    if (capabilityEntries.length === 0) {
      return next(createApiError(
        `No entries found for capability '${capability}' on this record`,
        404,
        'NOT_FOUND'
      ));
    }

    // Get the most recent entry
    const latestEntry = capabilityEntries[capabilityEntries.length - 1];
    const isActive = latestEntry.type === 'capability_activated';

    res.json({
      recordId,
      capability,
      status: isActive ? 'ACTIVE' : 'SKIPPED',
      latestEvaluation: {
        event: latestEntry.event,
        timestamp: latestEntry.traceTimestamp,
        type: latestEntry.type,
        detail: latestEntry.detail,
        condition: latestEntry.condition,
      },
      history: capabilityEntries.map(e => ({
        event: e.event,
        timestamp: e.traceTimestamp,
        type: e.type,
        detail: e.detail,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Query: What capabilities were active during an event?
router.get('/active/:recordId/:event', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recordId = req.params.recordId as string;
    const event = req.params.event as string;
    const traces = await getTracesForRecord(recordId);

    const eventTrace = traces.find(t => t.event === event);
    if (!eventTrace) {
      return next(createApiError(`No trace found for event '${event}'`, 404, 'NOT_FOUND'));
    }

    const activated = eventTrace.entries
      .filter(e => e.type === 'capability_activated')
      .map(e => ({
        capability: e.capability,
        detail: e.detail,
        condition: e.condition,
      }));

    const skipped = eventTrace.entries
      .filter(e => e.type === 'capability_skipped')
      .map(e => ({
        capability: e.capability,
        detail: e.detail,
        condition: e.condition,
      }));

    res.json({
      recordId,
      event,
      traceId: eventTrace.id,
      timestamp: eventTrace.timestamp,
      activated,
      skipped,
      summary: eventTrace.summary,
    });
  } catch (error) {
    next(error);
  }
});

export { router as traceRoutes };
