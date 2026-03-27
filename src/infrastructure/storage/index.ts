// Database connection
export {
  initializeDatabase,
  getPool,
  query,
  withTransaction,
  closeDatabase,
  healthCheck,
} from './db.js';

export type { DatabaseConfig } from './db.js';

// Manifest storage
export {
  createManifest,
  getActiveManifest,
  getManifestById,
  getManifestByVersion,
  listManifests,
  updateManifest,
  deactivateManifest,
  deleteManifest,
} from './manifests.js';

export type { StoredManifest } from './manifests.js';

// Record storage
export {
  createRecord,
  getRecordById,
  updateRecord,
  updateRecordState,
  updateRecordWithState,
  listRecords,
  countRecords,
  deleteRecord,
  queryRecordsByField,
} from './records.js';

export type { StoredRecord, CreateRecordInput, ListRecordsOptions } from './records.js';

// Trace storage
export {
  saveTrace,
  getTraceById,
  getTracesForRecord,
  listTraces,
  findTracesByCapability,
  findSkippedCapabilityTraces,
  deleteOldTraces,
} from './traces.js';

export type { StoredTrace, ListTracesOptions } from './traces.js';

// Scheduled action storage
export {
  scheduleAction,
  getPendingActions,
  getActionsForRecord,
  markActionExecuted,
  markActionFailed,
  cancelAction,
  cancelActionsForRecord,
  deleteOldActions,
} from './scheduled-actions.js';

export type {
  StoredScheduledAction,
  CreateScheduledActionInput,
  ActionStatus,
} from './scheduled-actions.js';
