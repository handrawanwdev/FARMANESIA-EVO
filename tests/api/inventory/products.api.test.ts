import axios from 'axios';
import { CreateMockData } from '../../utils/mock-data-generator';
import { ApiError } from '@/middleware/error-handler';

/**
 * Integration tests for the Product API endpoint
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

describe('Products API - Integration Tests', () => {
  // Setup test data before tests
  beforeAll(async () => {
    // Generate test data for each tenant
    for (const tenant of testTenants) {
      const mockDataGenerator = new CreateMockData(tenant.id);
      await mockDataGenerator.createProducts(10);
    }
  });

  test('GET /api/inventory/products returns products only for the requesting tenant', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Fetch products for tenant 1
    const tenant1Response = await tenant1Client.get('/api/inventory/products');
    expect(tenant1Response.status).toBe(200);
    expect(tenant1Response.data.success).toBe(true);
    
    const tenant1Products = tenant1Response.data.data.products;
    expect(Array.isArray(tenant1Products)).toBe(true);
    
    // Ensure all products belong to tenant 1
    tenant1Products.forEach((product: any) => {
      expect(product.tenantId).toBe(testTenants[0].id);
    });
    
    // Fetch products for tenant 2
    const tenant2Response = await tenant2Client.get('/api/inventory/products');
    expect(tenant2Response.status).toBe(200);
    expect(tenant2Response.data.success).toBe(true);
    
    const tenant2Products = tenant2Response.data.data.products;
    expect(Array.isArray(tenant2Products)).toBe(true);
    
    // Ensure all products belong to tenant 2
    tenant2Products.forEach((product: any) => {
      expect(product.tenantId).toBe(testTenants[1].id);
    });
    
    // Verify tenant isolation by comparing product IDs
    const tenant1ProductIds = new Set(tenant1Products.map((p: any) => p.id));
    const tenant2ProductIds = new Set(tenant2Products.map((p: any) => p.id));
    
    // There should be no overlap between the product IDs of different tenants
    const intersection = [...tenant1ProductIds].filter(id => tenant2ProductIds.has(id));
    expect(intersection.length).toBe(0);
  });

  test('GET /api/inventory/products/:id verifies tenant isolation for single product', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Create API clients for each tenant
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    // Get products for tenant 1
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/products');
    const tenant1Products = tenant1ListResponse.data.data.products;
    
    if (tenant1Products.length === 0) {
      console.warn('No products found for tenant 1, skipping test');
      return;
    }
    
    // Get first product ID from tenant 1
    const tenant1ProductId = tenant1Products[0].id;
    
    // Tenant 1 should be able to access their own product
    const tenant1ProductResponse = await tenant1Client.get(`/api/inventory/products?id=${tenant1ProductId}`);
    expect(tenant1ProductResponse.status).toBe(200);
    expect(tenant1ProductResponse.data.success).toBe(true);
    expect(tenant1ProductResponse.data.data.id).toBe(tenant1ProductId);
    
    // Tenant 2 should not be able to access tenant 1's product
    try {
      await tenant2Client.get(`/api/inventory/products?id=${tenant1ProductId}`);
      // If we reach here, the test failed because tenant 2 shouldn't be able to access tenant 1's product
      fail('Tenant isolation breach: Tenant 2 was able to access Tenant 1 product');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.error.code).toBe('NOT_FOUND');
    }
  });

  test('POST /api/inventory/products - Creates product with red-orange theme color for status', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    const newProduct = {
      name: 'Test Product API',
      category: 'Analgesic',
      price: 15000,
      stockQuantity: 100,
      description: 'Test product created through API test'
    };
    
    const response = await tenant1Client.post('/api/inventory/products', newProduct);
    
    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    
    const createdProduct = response.data.data;
    expect(createdProduct.name).toBe(newProduct.name);
    expect(createdProduct.tenantId).toBe(testTenants[0].id);
    
    // Verify product uses red-orange theme colors for status
    expect(createdProduct.statusColor).toMatch(/(#ef4444|#f97316|#fb923c|#b91c1c|#a86f3e)/);
  });

  test('PUT /api/inventory/products - Updates product with tenant isolation', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    // Get a product from tenant 1
    const tenant1Client = createApiClient(testTenants[0]);
    const tenant2Client = createApiClient(testTenants[1]);
    
    const tenant1ListResponse = await tenant1Client.get('/api/inventory/products');
    const tenant1Products = tenant1ListResponse.data.data.products;
    
    if (tenant1Products.length === 0) {
      console.warn('No products found for tenant 1, skipping test');
      return;
    }
    
    const productToUpdate = tenant1Products[0];
    const updateData = {
      id: productToUpdate.id,
      name: `${productToUpdate.name} - Updated`,
      price: productToUpdate.price + 5000
    };
    
    // Tenant 1 should be able to update their own product
    const updateResponse = await tenant1Client.put('/api/inventory/products', updateData);
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.data.success).toBe(true);
    expect(updateResponse.data.data.name).toBe(updateData.name);
    expect(updateResponse.data.data.price).toBe(updateData.price);
    
    // Tenant 2 should not be able to update tenant 1's product
    try {
      await tenant2Client.put('/api/inventory/products', updateData);
      fail('Tenant isolation breach: Tenant 2 was able to update Tenant 1 product');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.success).toBe(false);
      expect(error.response.data.error.code).toBe('NOT_FOUND');
    }
  });

  test('Products API handles offline mode with fallback data', async () => {
    // Skip test in CI environment
    if (process.env.CI) {
      return;
    }

    const tenant1Client = createApiClient(testTenants[0]);
    
    // Mock a database error by adding a special header that would trigger fallback mode
    const forceOfflineClient = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${testTenants[0].token}`,
        'X-Tenant-ID': testTenants[0].id,
        'X-Force-Offline': 'true' // Special header to simulate offline mode
      }
    });
    
    const response = await forceOfflineClient.get('/api/inventory/products');
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    
    // Check if response indicates fallback mode
    expect(response.data.data.isFallback).toBe(true);
    
    // Fallback data should contain products
    expect(Array.isArray(response.data.data.products)).toBe(true);
    
    // Response should have header indicating fallback mode
    expect(response.headers['x-data-source']).toBe('fallback');
  });
});
