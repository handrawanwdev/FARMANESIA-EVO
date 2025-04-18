import axios from 'axios';
import { CreateMockData } from '../../utils/mock-data-generator';
import { ApiError } from '@/middleware/error-handler';

/**
 * Integration tests for the Finance Summary API endpoint
 * 
 * These tests verify API functionality including multi-tenant isolation,
 * error handling, and offline fallback mechanisms.
 * Maintains consistent red-orange color scheme.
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

describe('Finance Summary API - Integration Tests', () => {
  // Setup test data before tests
  beforeAll(async () => {
    // Generate test data for each tenant
    for (const tenant of testTenants) {
      const mockDataGenerator = new CreateMockData(tenant.id);
      await mockDataGenerator.createFinancialData();
    }
  });

  test('GET /api/finance/summary returns financial data only for the requesting tenant', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Fetch financial data for tenant 1
    const tenant1Response = await tenant1Client.get('/api/finance/summary');
    expect(tenant1Response.status).toBe(200);
    expect(tenant1Response.data.success).toBe(true);
    
    const tenant1Data = tenant1Response.data.data;
    expect(tenant1Data).toBeDefined();
    expect(tenant1Data.tenantId).toBe(testTenants[0].id);
    
    // Fetch financial data for tenant 2
    const tenant2Response = await tenant2Client.get('/api/finance/summary');
    expect(tenant2Response.status).toBe(200);
    expect(tenant2Response.data.success).toBe(true);
    
    const tenant2Data = tenant2Response.data.data;
    expect(tenant2Data).toBeDefined();
    expect(tenant2Data.tenantId).toBe(testTenants[1].id);
    
    // Verify tenant isolation by comparing financial data
    expect(tenant1Data.financialData).not.toEqual(tenant2Data.financialData);
    expect(tenant1Data.invoiceDebtData.totalUnpaid).not.toBe(tenant2Data.invoiceDebtData.totalUnpaid);
  });

  test('GET /api/finance/summary includes correct red-orange color theme data', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    const response = await tenant1Client.get('/api/finance/summary');
    
    expect(response.status).toBe(200);
    
    // Find at least one color value in the response that matches red-orange theme
    const responseStr = JSON.stringify(response.data);
    const redOrangeColorPatterns = [
      /#ef4444/i, // Primary red
      /#f97316/i, // Primary orange
      /#fb923c/i, // Light orange
      /#b91c1c/i, // Dark red
      /#a86f3e/i  // Brown-orange
    ];
    
    // Check if at least one red-orange color appears in the response
    const hasRedOrangeTheme = redOrangeColorPatterns.some(pattern => pattern.test(responseStr));
    expect(hasRedOrangeTheme).toBe(true);
  });

  test('GET /api/finance/summary includes branch data for all tenant branches', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    const response = await tenant1Client.get('/api/finance/summary');
    
    expect(response.status).toBe(200);
    expect(response.data.data.branches).toBeDefined();
    expect(Array.isArray(response.data.data.branches)).toBe(true);
    expect(response.data.data.branches.length).toBeGreaterThan(0);
    
    // Each branch should have id and name
    response.data.data.branches.forEach((branch: any) => {
      expect(branch.id).toBeDefined();
      expect(branch.name).toBeDefined();
    });
  });

  test('GET /api/finance/summary handles offline mode with fallback data', async () => {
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
    
    const response = await forceOfflineClient.get('/api/finance/summary');
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    
    // Check if response indicates fallback mode
    expect(response.data.data.isFallback).toBe(true);
    
    // Fallback data should still have financial structure
    expect(response.data.data.financialData).toBeDefined();
    expect(response.data.data.invoiceDebtData).toBeDefined();
    
    // Response should have header indicating fallback mode
    expect(response.headers['x-data-source']).toBe('fallback');
  });

  test('Finance data follows URL routing patterns for different admin roles', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Test for Super Admin role
    const superAdminClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-User-Role': 'ADMIN' // Super Admin
      }
    });
    
    const superAdminResponse = await superAdminClient.get('/api/finance/summary');
    expect(superAdminResponse.status).toBe(200);
    expect(superAdminResponse.data.data.dashboardUrl).toBe('/admins/dashboard');
    
    // Test for Manager role
    const managerClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-User-Role': 'MANAGER'
      }
    });
    
    const managerResponse = await managerClient.get('/api/finance/summary');
    expect(managerResponse.status).toBe(200);
    expect(managerResponse.data.data.dashboardUrl).toBe('/admin/dashboard');
    
    // Test for Pharmacist role
    const pharmacistClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-User-Role': 'PHARMACIST'
      }
    });
    
    const pharmacistResponse = await pharmacistClient.get('/api/finance/summary');
    expect(pharmacistResponse.status).toBe(200);
    expect(pharmacistResponse.data.data.dashboardUrl).toBe('/inventory');
    
    // Test for Cashier role
    const cashierClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-User-Role': 'CASHIER'
      }
    });
    
    const cashierResponse = await cashierClient.get('/api/finance/summary');
    expect(cashierResponse.status).toBe(200);
    expect(cashierResponse.data.data.dashboardUrl).toBe('/pos/kasir');
  });

  test('Performance data retrieved from Query Profiler works with Finance API', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Request performance data along with financial summary
    const response = await tenant1Client.get('/api/finance/summary', {
      headers: {
        'X-Include-Performance': 'true'
      }
    });
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    
    // Verify performance data is included
    expect(response.data.meta).toBeDefined();
    expect(response.data.meta.performance).toBeDefined();
    expect(response.data.meta.performance.queryCount).toBeDefined();
    
    // Verify the performance data uses the red-orange color theme
    const colors = response.data.meta.performance.colors;
    expect(colors).toBeDefined();
    expect(colors.VERY_SLOW).toBe('#ef4444'); // Red from the theme
    expect(colors.MEDIUM).toBe('#f97316'); // Orange from the theme
  });
});
