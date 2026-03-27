// ⚠️ AUTO-GENERATED - Do not edit manually
// This file is regenerated when manifests change

import { pool } from './database.js';
import { DocumentRepository } from '../generated/api/repositories/DocumentRepository.js';
import { DocumentVersionRepository } from '../generated/api/repositories/DocumentVersionRepository.js';
import { IncidentRepository } from '../generated/api/repositories/IncidentRepository.js';
import { IncidentUpdateRepository } from '../generated/api/repositories/IncidentUpdateRepository.js';
import { LocationRepository } from '../generated/api/repositories/LocationRepository.js';
import { ResourceRepository } from '../generated/api/repositories/ResourceRepository.js';
import { ResponderRepository } from '../generated/api/repositories/ResponderRepository.js';
import { TeamRepository } from '../generated/api/repositories/TeamRepository.js';

export const repositories = {
  document: new DocumentRepository(pool),
  documentversion: new DocumentVersionRepository(pool),
  incident: new IncidentRepository(pool),
  incidentupdate: new IncidentUpdateRepository(pool),
  location: new LocationRepository(pool),
  resource: new ResourceRepository(pool),
  responder: new ResponderRepository(pool),
  team: new TeamRepository(pool),
};
