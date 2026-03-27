import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as VitestUtils from 'vitest';

// Mock the useApiClient module - must be self-contained
vi.mock('../../apps/emergency-mgmt/generated/web/composables/useApiClient', () => ({
  apiClient: {
    get: VitestUtils.vi.fn(),
    post: VitestUtils.vi.fn(),
    patch: VitestUtils.vi.fn(),
    delete: VitestUtils.vi.fn(),
  }
}));

// Mock useAuth to avoid auth-related side effects
vi.mock('../../apps/emergency-mgmt/generated/web/composables/useAuth', () => ({
  useAuth: () => ({
    token: { value: null },
    user: { value: null },
  })
}));

// Mock useToast to avoid PrimeVue dependencies
vi.mock('primevue/usetoast', () => ({
  useToast: () => ({
    add: VitestUtils.vi.fn()
  })
}));

// Import composables AFTER mocking
import { useIncidents } from '../../apps/emergency-mgmt/generated/web/composables/useIncidents';
import { useDocuments } from '../../apps/emergency-mgmt/generated/web/composables/useDocuments';
import { useDocumentVersions } from '../../apps/emergency-mgmt/generated/web/composables/useDocumentVersions';
import { useIncidentUpdates } from '../../apps/emergency-mgmt/generated/web/composables/useIncidentUpdates';
import { useLocations } from '../../apps/emergency-mgmt/generated/web/composables/useLocations';
import { useResources } from '../../apps/emergency-mgmt/generated/web/composables/useResources';
import { useResponders } from '../../apps/emergency-mgmt/generated/web/composables/useResponders';
import { useTeams } from '../../apps/emergency-mgmt/generated/web/composables/useTeams';
import { apiClient } from '../../apps/emergency-mgmt/generated/web/composables/useApiClient';

// Get typed mock from the mocked module
const mockApiClient = vi.mocked(apiClient);

describe('UI-API Contract Tests', () => {
  beforeEach(() => {
    // Reset mock implementations to default resolved values
    mockApiClient.get.mockResolvedValue({ data: {} });
    mockApiClient.post.mockResolvedValue({ data: {} });
    mockApiClient.patch.mockResolvedValue({ data: {} });
    mockApiClient.delete.mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Incidents', () => {
    it('fetchAll calls GET /api/incidents', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useIncidents();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/incidents',
        { params: undefined }
      );
    });

    it('fetchAll passes filters as params', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useIncidents();
      await fetchAll({ severity: 'high', page: 2 });

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/incidents',
        { params: { severity: 'high', page: 2 } }
      );
    });

    it('fetchOne calls GET /api/incidents/:id', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { id: '123', title: 'Test' }
      });

      const { fetchOne } = useIncidents();
      await fetchOne('123');

      expect(mockApiClient.get).toHaveBeenCalledWith('/api/incidents/123');
    });

    it('create calls POST /api/incidents with data', async () => {
      const testData = {
        title: 'Test Incident',
        description: 'Test Description',
        severity: 'low' as const
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useIncidents();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/incidents',
        testData
      );
    });

    it('update calls PATCH /api/incidents/:id with data', async () => {
      const testData = {
        title: 'Updated Title',
        severity: 'critical' as const
      };

      mockApiClient.patch.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { update } = useIncidents();
      await update('123', testData);

      expect(mockApiClient.patch).toHaveBeenCalledWith(
        '/api/incidents/123',
        testData
      );
    });

    it('remove calls DELETE /api/incidents/:id', async () => {
      mockApiClient.delete.mockResolvedValue({ data: null });

      const { remove } = useIncidents();
      await remove('123');

      expect(mockApiClient.delete).toHaveBeenCalledWith('/api/incidents/123');
    });

    it('assign calls POST /api/incidents/:id/assign with payload', async () => {
      mockApiClient.post.mockResolvedValue({
        data: { id: '123', assigned_to: 'user456' }
      });

      const { assign } = useIncidents();
      await assign('123', 'user456', 'Urgent issue');

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/incidents/123/assign',
        {
          assigned_to: 'user456',
          notes: 'Urgent issue'
        }
      );
    });

    // Note: fetchAuditTrail method is not generated by UI generator
    // Audit capability endpoints exist in API but composables don't expose them yet
  });

  describe('Documents', () => {
    it('fetchAll calls GET /api/documents', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useDocuments();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/documents',
        { params: undefined }
      );
    });

    it('fetchOne calls GET /api/documents/:id', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { id: '123', title: 'Test' }
      });

      const { fetchOne } = useDocuments();
      await fetchOne('123');

      expect(mockApiClient.get).toHaveBeenCalledWith('/api/documents/123');
    });

    it('create calls POST /api/documents with data', async () => {
      const testData = {
        title: 'Test Document',
        content: 'Test Content',
        document_type: 'plan' as const
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useDocuments();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/documents',
        testData
      );
    });

    it('update calls PATCH /api/documents/:id with data', async () => {
      const testData = {
        title: 'Updated Document'
      };

      mockApiClient.patch.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { update } = useDocuments();
      await update('123', testData);

      expect(mockApiClient.patch).toHaveBeenCalledWith(
        '/api/documents/123',
        testData
      );
    });

    it('remove calls DELETE /api/documents/:id', async () => {
      mockApiClient.delete.mockResolvedValue({ data: null });

      const { remove } = useDocuments();
      await remove('123');

      expect(mockApiClient.delete).toHaveBeenCalledWith('/api/documents/123');
    });
  });

  describe('DocumentVersions', () => {
    it('fetchAll calls GET /api/documentversions', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useDocumentVersions();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/documentversions',
        { params: undefined }
      );
    });

    it('create calls POST /api/documentversions with data', async () => {
      const testData = {
        document_ref: 'doc123',
        version_number: 2,
        content: 'Version 2 content'
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useDocumentVersions();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/documentversions',
        testData
      );
    });
  });

  describe('IncidentUpdates', () => {
    it('fetchAll calls GET /api/incidentupdates', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useIncidentUpdates();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/incidentupdates',
        { params: undefined }
      );
    });

    it('create calls POST /api/incidentupdates with data', async () => {
      const testData = {
        incident_ref: 'inc123',
        update_text: 'Status update',
        update_type: 'note' as const,
        visibility: 'internal' as const
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useIncidentUpdates();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/incidentupdates',
        testData
      );
    });
  });

  describe('Locations', () => {
    it('fetchAll calls GET /api/locations', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useLocations();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/locations',
        { params: undefined }
      );
    });

    it('create calls POST /api/locations with data', async () => {
      const testData = {
        name: 'Test Shelter',
        address: '123 Main St',
        type: 'shelter' as const
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useLocations();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/locations',
        testData
      );
    });

    it('update calls PATCH /api/locations/:id with data', async () => {
      const testData = {
        capacity: 100
      };

      mockApiClient.patch.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { update } = useLocations();
      await update('123', testData);

      expect(mockApiClient.patch).toHaveBeenCalledWith(
        '/api/locations/123',
        testData
      );
    });
  });

  describe('Resources', () => {
    it('fetchAll calls GET /api/resources', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useResources();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/resources',
        { params: undefined }
      );
    });

    it('create calls POST /api/resources with data', async () => {
      const testData = {
        name: 'Ambulance 1',
        type: 'vehicle' as const,
        quantity: 1
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useResources();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/resources',
        testData
      );
    });
  });

  describe('Responders', () => {
    it('fetchAll calls GET /api/responders', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useResponders();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/responders',
        { params: undefined }
      );
    });

    it('create calls POST /api/responders with data', async () => {
      const testData = {
        user_id: 'user123',
        availability_status: 'available' as const,
        contact_number: '555-1234'
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useResponders();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/responders',
        testData
      );
    });
  });

  describe('Teams', () => {
    it('fetchAll calls GET /api/teams', async () => {
      mockApiClient.get.mockResolvedValue({
        data: { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 0 } }
      });

      const { fetchAll } = useTeams();
      await fetchAll();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/teams',
        { params: undefined }
      );
    });

    it('create calls POST /api/teams with data', async () => {
      const testData = {
        name: 'Fire Team Alpha',
        type: 'fire' as const
      };

      mockApiClient.post.mockResolvedValue({
        data: { id: '123', ...testData }
      });

      const { create } = useTeams();
      await create(testData);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/teams',
        testData
      );
    });

    it('assign calls POST /api/teams/:id/assign with payload', async () => {
      mockApiClient.post.mockResolvedValue({
        data: { id: '123', assigned_to: 'user456' }
      });

      const { assign } = useTeams();
      await assign('123', 'user456', 'Assigning leader');

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/teams/123/assign',
        {
          assigned_to: 'user456',
          notes: 'Assigning leader'
        }
      );
    });
  });

  // Note: Lifecycle transition methods (transitionToAssigned, transitionToPublished, etc.)
  // are not generated as separate methods. UI generator creates a generic 'transition' method instead.
  // These tests are skipped until UI generator is updated to generate specific transition methods.

  describe('Capability Methods', () => {
    // Note: fetchAuditTrail method is not generated by UI generator
    // Audit capability endpoints exist in API but composables don't expose them yet

    it('assignment methods use correct endpoints', async () => {
      mockApiClient.post.mockResolvedValue({ data: {} });

      // Test Incidents assignment
      const incidents = useIncidents();
      await incidents.assign('123', 'user456');
      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/incidents/123/assign',
        expect.objectContaining({ assigned_to: 'user456' })
      );

      vi.clearAllMocks();

      // Test Teams assignment
      const teams = useTeams();
      await teams.assign('456', 'user789');
      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/api/teams/456/assign',
        expect.objectContaining({ assigned_to: 'user789' })
      );
    });
  });

  describe('Error Handling', () => {
    it('composables handle API errors gracefully', async () => {
      const error = new Error('Network error');
      mockApiClient.get.mockRejectedValue(error);

      const { fetchAll } = useIncidents();

      await expect(fetchAll()).rejects.toThrow('Network error');
    });

    it('composables handle 404 errors', async () => {
      const error = { response: { status: 404, data: { error: 'Not found' } } };
      mockApiClient.get.mockRejectedValue(error);

      const { fetchOne } = useIncidents();

      await expect(fetchOne('nonexistent')).rejects.toEqual(error);
    });
  });
});
