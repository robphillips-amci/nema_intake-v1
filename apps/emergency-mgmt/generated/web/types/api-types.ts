// Generated: types/api-types.ts
// TypeScript type definitions for API entities

// Base entity types
export interface Document {
  title: string;
  content: string;
  document_type: 'plan' | 'procedure' | 'report' | 'training';
  current_version?: number;
  state: 'draft' | 'review' | 'published' | 'archived';
}

export interface DocumentVersion {
  document_ref: any;
  version_number: number;
  content: string;
  change_summary?: string;
}

export interface Incident {
  title: string;
  description?: string;
  severity: 'low' | 'medium' | 'critical';
  location?: string;
  state: 'new' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
}

export interface IncidentUpdate {
  incident_ref: any;
  update_text: string;
  update_type: 'status_change' | 'note' | 'action_taken' | 'resource_deployed';
  visibility: 'internal' | 'public';
}

export interface Location {
  name: string;
  address?: string;
  coordinates?: any;
  capacity?: number;
  type: 'shelter' | 'hospital' | 'fire_station' | 'police_station' | 'command_center';
  state: 'active' | 'inactive';
}

export interface Resource {
  name: string;
  type: 'vehicle' | 'equipment' | 'supplies' | 'personnel';
  quantity?: number;
  location_ref?: any;
  incident_ref?: any;
  state: 'available' | 'assigned' | 'in_use' | 'maintenance' | 'retired';
}

export interface Responder {
  user_id: string;
  certifications?: string[];
  specialties?: string[];
  availability_status: 'available' | 'on_duty' | 'off_duty' | 'unavailable';
  contact_number?: string;
  state: 'active' | 'on_leave' | 'inactive';
}

export interface Team {
  name: string;
  type: 'fire' | 'medical' | 'rescue' | 'hazmat' | 'command';
  leader_ref?: any;
  member_count?: number;
  location_ref?: any;
  state: 'active' | 'inactive';
}

// Request types
export interface CreateDocumentRequest {
  title?: string;
  content?: string;
  document_type?: 'plan' | 'procedure' | 'report' | 'training';
  current_version?: number;
}

export interface UpdateDocumentRequest {
  title?: string;
  content?: string;
  document_type?: 'plan' | 'procedure' | 'report' | 'training';
  current_version?: number;
}

export interface CreateDocumentVersionRequest {
  document_ref?: any;
  version_number?: number;
  content?: string;
  change_summary?: string;
}

export interface UpdateDocumentVersionRequest {
  document_ref?: any;
  version_number?: number;
  content?: string;
  change_summary?: string;
}

export interface CreateIncidentRequest {
  title?: string;
  description?: string;
  severity?: 'low' | 'medium' | 'critical';
  location?: string;
}

export interface UpdateIncidentRequest {
  title?: string;
  description?: string;
  severity?: 'low' | 'medium' | 'critical';
  location?: string;
}

export interface CreateIncidentUpdateRequest {
  incident_ref?: any;
  update_text?: string;
  update_type?: 'status_change' | 'note' | 'action_taken' | 'resource_deployed';
  visibility?: 'internal' | 'public';
}

export interface UpdateIncidentUpdateRequest {
  incident_ref?: any;
  update_text?: string;
  update_type?: 'status_change' | 'note' | 'action_taken' | 'resource_deployed';
  visibility?: 'internal' | 'public';
}

export interface CreateLocationRequest {
  name?: string;
  address?: string;
  coordinates?: any;
  capacity?: number;
  type?: 'shelter' | 'hospital' | 'fire_station' | 'police_station' | 'command_center';
}

export interface UpdateLocationRequest {
  name?: string;
  address?: string;
  coordinates?: any;
  capacity?: number;
  type?: 'shelter' | 'hospital' | 'fire_station' | 'police_station' | 'command_center';
}

export interface CreateResourceRequest {
  name?: string;
  type?: 'vehicle' | 'equipment' | 'supplies' | 'personnel';
  quantity?: number;
  location_ref?: any;
  incident_ref?: any;
}

export interface UpdateResourceRequest {
  name?: string;
  type?: 'vehicle' | 'equipment' | 'supplies' | 'personnel';
  quantity?: number;
  location_ref?: any;
  incident_ref?: any;
}

export interface CreateResponderRequest {
  user_id?: string;
  certifications?: string[];
  specialties?: string[];
  availability_status?: 'available' | 'on_duty' | 'off_duty' | 'unavailable';
  contact_number?: string;
}

export interface UpdateResponderRequest {
  user_id?: string;
  certifications?: string[];
  specialties?: string[];
  availability_status?: 'available' | 'on_duty' | 'off_duty' | 'unavailable';
  contact_number?: string;
}

export interface CreateTeamRequest {
  name?: string;
  type?: 'fire' | 'medical' | 'rescue' | 'hazmat' | 'command';
  leader_ref?: any;
  member_count?: number;
  location_ref?: any;
}

export interface UpdateTeamRequest {
  name?: string;
  type?: 'fire' | 'medical' | 'rescue' | 'hazmat' | 'command';
  leader_ref?: any;
  member_count?: number;
  location_ref?: any;
}

// Response types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Error types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}
