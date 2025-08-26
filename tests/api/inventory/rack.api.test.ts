import axios from 'axios';
import { CreateMockData } from '../../utils/mock-data-generator';

/**
 * Integration tests for the Rack API endpoint
 * 
 * These tests verify API functionality including multi-tenant isolation,
 * error handling, and offline fallback mechanisms.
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

describe('Racks API - Integration Tests', () => {
  // Setup test data before tests
  beforeAll(async () => {
    // Generate test data for each tenant
    for (const tenant of testTenants) {
      const mockDataGenerator = new CreateMockData(tenant.id);
      // Create test warehouses first since racks need warehouse IDs
      await mockDataGenerator.createWarehouses(2);
      await mockDataGenerator.createRacks(5);
    }
  });

  test('GET /api/inventory/racks returns racks only for the requesting tenant', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Fetch racks for tenant 1
    const tenant1Response = await tenant1Client.get('/api/inventory/racks');
    expect(tenant1Response.status).toBe(200);
    expect(tenant1Response.data.success).toBe(true);
    
    const tenant1Racks = tenant1Response.data.data;
    expect(Array.isArray(tenant1Racks)).toBe(true);
    
    // Ensure all racks belong to tenant 1
    tenant1Racks.forEach((rack: any) => {
      expect(rack.tenantId).toBe(testTenants[0].id);
    });
    
    // Fetch racks for tenant 2
    const tenant2Response = await tenant2Client.get('/api/inventory/racks');
    expect(tenant2Response.status).toBe(200);
    expect(tenant2Response.data.success).toBe(true);
    
    const tenant2Racks = tenant2Response.data.data;
    expect(Array.isArray(tenant2Racks)).toBe(true);
    
    // Ensure all racks belong to tenant 2
    tenant2Racks.forEach((rack: any) => {
      expect(rack.tenantId).toBe(testTenants[1].id);
    });
    
    // Verify tenant isolation by comparing rack IDs
    const tenant1RackIds = new Set(tenant1Racks.map((p: any) => p.id));
    const tenant2RackIds = new Set(tenant2Racks.map((p: any) => p.id));
    
    // There should be no overlap between the rack IDs of different tenants
    const intersection = [...tenant1RackIds].filter(id => tenant2RackIds.has(id));
    expect(intersection.length).toBe(0);
  });

  test('GET /api/inventory/rack-by-id/:id verifies tenant isolation for single rack', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Get racks for tenant 1
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/racks');
    const tenant1Racks = tenant1ListResponse.data.data;
    
    if (tenant1Racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }
    
    // Get first rack ID from tenant 1
    const tenant1RackId = tenant1Racks[0].id;
    
    // Tenant 1 should be able to access their own rack
    const tenant1RackResponse = await tenant1Client.get(`/api/inventory/rack-by-id?id=${tenant1RackId}`);
    expect(tenant1RackResponse.status).toBe(200);
    expect(tenant1RackResponse.data.success).toBe(true);
    expect(tenant1RackResponse.data.data.id).toBe(tenant1RackId);
    
    // Tenant 2 should not be able to access tenant 1's rack
    try {
      await tenant2Client.get(`/api/inventory/rack-by-id?id=${tenant1RackId}`);
      // If we reach here, the test failed because tenant 2 shouldn't be able to access tenant 1's rack
      fail('Tenant isolation breach: Tenant 2 was able to access Tenant 1 rack');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Rack not found');
    }
  });

  test('POST /api/inventory/racks - Creates rack with proper validation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Get warehouse IDs for tenant 1
    const warehousesResponse = await tenant1Client.get('/api/inventory/warehouses');
    const warehouses = warehousesResponse.data.data;
    
    if (warehouses.length === 0) {
      console.warn('No warehouses found for tenant 1, skipping test');
      return;
    }

    const warehouseId = warehouses[0].id;
    
    // Test with valid data
    const newRack = {
      code: 'TEST-RACK-1',
      name: 'Test Rack 1',
      warehouseId: warehouseId,
      floor: 1,
      capacity: 100,
      isActive: true
    };
    
    const response = await tenant1Client.post('/api/inventory/racks', newRack);
    
    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    
    const createdRack = response.data.data;
    expect(createdRack.code).toBe(newRack.code);
    expect(createdRack.name).toBe(newRack.name);
    expect(createdRack.tenantId).toBe(testTenants[0].id);

    // Test validation errors - missing required fields
    const invalidRack = {
      name: 'Invalid Rack'
      // Missing code and warehouseId
    };
    
    try {
      await tenant1Client.post('/api/inventory/racks', invalidRack);
      fail('Validation should have failed for missing required fields');
    } catch (error: any) {
      expect(error.response.status).toBe(400);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Code and warehouseId are required');
    }
  });

  test('PUT /api/inventory/rack-by-id - Updates rack with tenant isolation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Get a rack from tenant 1
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/racks');
    const tenant1Racks = tenant1ListResponse.data.data;
    
    if (tenant1Racks.length === 0) {
      console.warn('No racks found for tenant 1, skipping test');
      return;
    }
    
    const rackToUpdate = tenant1Racks[0];
    const updateData = {
      code: `${rackToUpdate.code}-UPDATED`,
      name: `${rackToUpdate.name} - Updated`,
      warehouseId: rackToUpdate.warehouseId,
      floor: rackToUpdate.floor + 1
    };
    
    // Tenant 1 should be able to update their own rack
    const updateResponse = await tenant1Client.put(`/api/inventory/rack-by-id?id=${rackToUpdate.id}`, updateData);
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.data.success).toBe(true);
    expect(updateResponse.data.data.code).toBe(updateData.code);
    expect(updateResponse.data.data.name).toBe(updateData.name);
    expect(updateResponse.data.data.floor).toBe(updateData.floor);
    
    // Tenant 2 should not be able to update tenant 1's rack
    try {
      await tenant2Client.put(`/api/inventory/rack-by-id?id=${rackToUpdate.id}`, updateData);
      fail('Tenant isolation breach: Tenant 2 was able to update Tenant 1 rack');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Rack not found');
    }
  });

  test('DELETE /api/inventory/rack-by-id - Deletes rack with tenant isolation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);

    // Create a new rack to delete
    const warehousesResponse = await tenant1Client.get('/api/inventory/warehouses');
    const warehouses = warehousesResponse.data.data;
    
    if (warehouses.length === 0) {
      console.warn('No warehouses found for tenant 1, skipping test');
      return;
    }

    const warehouseId = warehouses[0].id;
    
    const newRack = {
      code: 'DELETE-TEST',
      name: 'Delete Test Rack',
      warehouseId: warehouseId,
      floor: 1,
      capacity: 100
    };
    
    const createResponse = await tenant1Client.post('/api/inventory/racks', newRack);
    const rackToDelete = createResponse.data.data;
    
    // Tenant 2 should not be able to delete tenant 1's rack
    try {
      await tenant2Client.delete(`/api/inventory/rack-by-id?id=${rackToDelete.id}`);
      fail('Tenant isolation breach: Tenant 2 was able to delete Tenant 1 rack');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.message).toContain('Rack not found');
    }
    
    // Tenant 1 should be able to delete their own rack
    const deleteResponse = await tenant1Client.delete(`/api/inventory/rack-by-id?id=${rackToDelete.id}`);
    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.data.success).toBe(true);
    expect(deleteResponse.data.data.id).toBe(rackToDelete.id);
    
    // Verify the rack was actually deleted
    try {
      await tenant1Client.get(`/api/inventory/rack-by-id?id=${rackToDelete.id}`);
      fail('Rack was not deleted successfully');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
    }
  });

  test('Racks API handles offline mode with fallback data', async () => {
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
    
    const response = await forceOfflineClient.get('/api/inventory/racks');
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    
    // Check if response indicates fallback mode
    expect(response.data.meta.isMock).toBe(true);
    
    // Fallback data should contain racks
    expect(Array.isArray(response.data.data)).toBe(true);
  });
});
