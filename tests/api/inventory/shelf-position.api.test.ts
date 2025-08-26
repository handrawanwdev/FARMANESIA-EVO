import axios from 'axios';
import { CreateMockData } from '../../utils/mock-data-generator';

/**
 * Integration tests for the Shelf Position API endpoint
 * 
 * These tests verify API functionality including multi-tenant isolation,
 * error handling, batch operations, and offline fallback mechanisms.
 */

// Define test tenant configurations
const testTenants = [
  {
    name: 'Tenant 1',
    id: 'tenant-1',
    token: 'test-token-1',
    role: 'ADMIN'
  },
  {
    name: 'Tenant 2',
    id: 'tenant-2',
    token: 'test-token-2',
    role: 'MANAGER'
  }
];

// Configure base API URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Create axios instances for each tenant
const createApiClient = (tenant: typeof testTenants[0]) => {
  return axios.create({
    baseURL: API_URL,
    headers: {
      'Authorization': `Bearer ${tenant.token}`,
      'X-Tenant-ID': tenant.id
    }
  });
};

describe('Shelf Positions API - Integration Tests', () => {
  // Setup test data before tests
  beforeAll(async () => {
    // Generate test data for each tenant
    for (const tenant of testTenants) {
      const mockDataGenerator = new CreateMockData(tenant.id);
      // Create prerequisites: warehouses and racks
      await mockDataGenerator.createWarehouses(2);
      await mockDataGenerator.createRacks(3);
      await mockDataGenerator.createShelfPositions(5);
    }
  });

  test('GET /api/inventory/shelf-positions returns positions only for the requesting tenant', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Fetch shelf positions for tenant 1
    const tenant1Response = await tenant1Client.get('/api/inventory/shelf-positions');
    expect(tenant1Response.status).toBe(200);
    expect(tenant1Response.data.success).toBe(true);
    
    const tenant1Positions = tenant1Response.data.data;
    expect(Array.isArray(tenant1Positions)).toBe(true);
    
    // Ensure all shelf positions belong to tenant 1
    tenant1Positions.forEach((position: any) => {
      expect(position.tenantId).toBe(testTenants[0].id);
    });
    
    // Fetch shelf positions for tenant 2
    const tenant2Response = await tenant2Client.get('/api/inventory/shelf-positions');
    expect(tenant2Response.status).toBe(200);
    expect(tenant2Response.data.success).toBe(true);
    
    const tenant2Positions = tenant2Response.data.data;
    expect(Array.isArray(tenant2Positions)).toBe(true);
    
    // Ensure all shelf positions belong to tenant 2
    tenant2Positions.forEach((position: any) => {
      expect(position.tenantId).toBe(testTenants[1].id);
    });
    
    // Verify tenant isolation by comparing shelf position IDs
    const tenant1PositionIds = new Set(tenant1Positions.map((p: any) => p.id));
    const tenant2PositionIds = new Set(tenant2Positions.map((p: any) => p.id));
    
    // There should be no overlap between the position IDs of different tenants
    const intersection = [...tenant1PositionIds].filter(id => tenant2PositionIds.has(id));
    expect(intersection.length).toBe(0);
  });

  test('GET /api/inventory/shelf-position-by-id/:id verifies tenant isolation for single position', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Get positions for tenant 1
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/shelf-positions');
    const tenant1Positions = tenant1ListResponse.data.data;
    
    if (tenant1Positions.length === 0) {
      console.warn('No shelf positions found for tenant 1, skipping test');
      return;
    }
    
    // Get first position ID from tenant 1
    const tenant1PositionId = tenant1Positions[0].id;
    
    // Tenant 1 should be able to access their own shelf position
    const tenant1PositionResponse = await tenant1Client.get(`/api/inventory/shelf-position-by-id?id=${tenant1PositionId}`);
    expect(tenant1PositionResponse.status).toBe(200);
    expect(tenant1PositionResponse.data.success).toBe(true);
    expect(tenant1PositionResponse.data.data.id).toBe(tenant1PositionId);
    
    // Tenant 2 should not be able to access tenant 1's position
    try {
      await tenant2Client.get(`/api/inventory/shelf-position-by-id?id=${tenant1PositionId}`);
      // If we reach here, the test failed because tenant 2 shouldn't be able to access tenant 1's position
      fail('Tenant isolation breach: Tenant 2 was able to access Tenant 1 shelf position');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Shelf position not found');
    }
  });

  test('POST /api/inventory/shelf-positions - Creates shelf position with proper validation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Get rack IDs for tenant 1
    const racksResponse = await tenant1Client.get('/api/inventory/racks');
    const racks = racksResponse.data.data;
    
    if (racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }

    const rackId = racks[0].id;
    
    // Test with valid data
    const newPosition = {
      code: 'TEST-POS-1',
      shelfName: 'Test Position 1',
      rackId: rackId,
      level: 1,
      section: 'A',
      capacity: 50,
      currentOccupancy: 0,
      description: 'Test shelf position'
    };
    
    const response = await tenant1Client.post('/api/inventory/shelf-positions', newPosition);
    
    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    
    const createdPosition = response.data.data;
    expect(createdPosition.code).toBe(newPosition.code);
    expect(createdPosition.shelfName).toBe(newPosition.shelfName);
    expect(createdPosition.tenantId).toBe(testTenants[0].id);

    // Test validation errors - missing required fields
    const invalidPosition = {
      shelfName: 'Invalid Position'
      // Missing code, rackId, level, section, and capacity
    };
    
    try {
      await tenant1Client.post('/api/inventory/shelf-positions', invalidPosition);
      fail('Validation should have failed for missing required fields');
    } catch (error: any) {
      expect(error.response.status).toBe(400);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('required');
    }
  });

  test('PUT /api/inventory/shelf-position-by-id - Updates position with tenant isolation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Get a position from tenant 1
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/shelf-positions');
    const tenant1Positions = tenant1ListResponse.data.data;
    
    if (tenant1Positions.length === 0) {
      console.warn('No shelf positions found for tenant 1, skipping test');
      return;
    }
    
    const positionToUpdate = tenant1Positions[0];
    const updateData = {
      code: `${positionToUpdate.code}-UPDATED`,
      shelfName: `${positionToUpdate.shelfName} - Updated`,
      level: positionToUpdate.level + 1,
      section: `${positionToUpdate.section}-UPD`,
      capacity: positionToUpdate.capacity + 10
    };
    
    // Tenant 1 should be able to update their own position
    const updateResponse = await tenant1Client.put(`/api/inventory/shelf-position-by-id?id=${positionToUpdate.id}`, updateData);
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.data.success).toBe(true);
    expect(updateResponse.data.data.code).toBe(updateData.code);
    expect(updateResponse.data.data.shelfName).toBe(updateData.shelfName);
    expect(updateResponse.data.data.level).toBe(updateData.level);
    
    // Tenant 2 should not be able to update tenant 1's position
    try {
      await tenant2Client.put(`/api/inventory/shelf-position-by-id?id=${positionToUpdate.id}`, updateData);
      fail('Tenant isolation breach: Tenant 2 was able to update Tenant 1 shelf position');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Shelf position not found');
    }
  });

  test('DELETE /api/inventory/shelf-position-by-id - Deletes position with tenant isolation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);

    // Create a new position to delete
    const racksResponse = await tenant1Client.get('/api/inventory/racks');
    const racks = racksResponse.data.data;
    
    if (racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }

    const rackId = racks[0].id;
    
    const newPosition = {
      code: 'DELETE-TEST-POS',
      shelfName: 'Delete Test Position',
      rackId: rackId,
      level: 2,
      section: 'B',
      capacity: 30
    };
    
    const createResponse = await tenant1Client.post('/api/inventory/shelf-positions', newPosition);
    const positionToDelete = createResponse.data.data;
    
    // Tenant 2 should not be able to delete tenant 1's position
    try {
      await tenant2Client.delete(`/api/inventory/shelf-position-by-id?id=${positionToDelete.id}`);
      fail('Tenant isolation breach: Tenant 2 was able to delete Tenant 1 shelf position');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Shelf position not found');
    }
    
    // Tenant 1 should be able to delete their own position
    const deleteResponse = await tenant1Client.delete(`/api/inventory/shelf-position-by-id?id=${positionToDelete.id}`);
    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.data.success).toBe(true);
    expect(deleteResponse.data.data.id).toBe(positionToDelete.id);
    
    // Verify the position was actually deleted
    try {
      await tenant1Client.get(`/api/inventory/shelf-position-by-id?id=${positionToDelete.id}`);
      fail('Shelf position was not deleted successfully');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
    }
  });

  test('POST /api/inventory/shelf-positions/batch - Creates multiple shelf positions in batch', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Get rack IDs for tenant 1
    const racksResponse = await tenant1Client.get('/api/inventory/racks');
    const racks = racksResponse.data.data;
    
    if (racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }

    const rackId = racks[0].id;
    
    // Create multiple positions in batch
    const batchPositions = [
      {
        code: 'BATCH-POS-1',
        shelfName: 'Batch Position 1',
        rackId: rackId,
        level: 1,
        section: 'X',
        capacity: 20
      },
      {
        code: 'BATCH-POS-2',
        shelfName: 'Batch Position 2',
        rackId: rackId,
        level: 1,
        section: 'Y',
        capacity: 30
      },
      {
        code: 'BATCH-POS-3',
        shelfName: 'Batch Position 3',
        rackId: rackId,
        level: 2,
        section: 'Z',
        capacity: 40
      }
    ];
    
    const batchResponse = await tenant1Client.post('/api/inventory/shelf-positions/batch', {
      positions: batchPositions
    });
    
    expect(batchResponse.status).toBe(201);
    expect(batchResponse.data.success).toBe(true);
    expect(Array.isArray(batchResponse.data.data)).toBe(true);
    expect(batchResponse.data.data.length).toBe(batchPositions.length);
    
    // Verify each position was created correctly
    for (let i = 0; i < batchPositions.length; i++) {
      const createdPosition = batchResponse.data.data[i];
      expect(createdPosition.code).toBe(batchPositions[i].code);
      expect(createdPosition.shelfName).toBe(batchPositions[i].shelfName);
      expect(createdPosition.tenantId).toBe(testTenants[0].id);
    }
  });

  test('DELETE /api/inventory/shelf-positions/batch - Deletes multiple shelf positions in batch', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Get rack IDs for tenant 1
    const racksResponse = await tenant1Client.get('/api/inventory/racks');
    const racks = racksResponse.data.data;
    
    if (racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }

    const rackId = racks[0].id;
    
    // Create positions to delete
    const positionsToDelete = [
      {
        code: 'DELETE-BATCH-1',
        shelfName: 'Delete Batch 1',
        rackId: rackId,
        level: 3,
        section: 'D',
        capacity: 25
      },
      {
        code: 'DELETE-BATCH-2',
        shelfName: 'Delete Batch 2',
        rackId: rackId,
        level: 3,
        section: 'E',
        capacity: 35
      }
    ];
    
    // Create the positions first
    const createResponse = await tenant1Client.post('/api/inventory/shelf-positions/batch', {
      positions: positionsToDelete
    });
    
    const createdPositions = createResponse.data.data;
    const positionIds = createdPositions.map((p: any) => p.id);
    
    // Delete the positions in batch
    const batchDeleteResponse = await tenant1Client.delete('/api/inventory/shelf-positions/batch', {
      data: { ids: positionIds }
    });
    
    expect(batchDeleteResponse.status).toBe(200);
    expect(batchDeleteResponse.data.success).toBe(true);
    expect(batchDeleteResponse.data.data.count).toBe(positionIds.length);
    
    // Verify positions were actually deleted
    for (const id of positionIds) {
      try {
        await tenant1Client.get(`/api/inventory/shelf-position-by-id?id=${id}`);
        fail('Shelf position was not deleted successfully in batch operation');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        expect(error.response.data.success).toBe(false);
      }
    }
  });

  test('Shelf Positions API handles offline mode with fallback data', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Mock a database error by adding a special header that would trigger fallback mode
    const forceOfflineClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-Force-Offline': 'true' // Special header to simulate offline mode
      }
    });
    
    const response = await forceOfflineClient.get('/api/inventory/shelf-positions');
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    
    // Check if response indicates fallback mode
    expect(response.data.meta.isMock).toBe(true);
    
    // Fallback data should contain shelf positions
    expect(Array.isArray(response.data.data)).toBe(true);
  });
});
