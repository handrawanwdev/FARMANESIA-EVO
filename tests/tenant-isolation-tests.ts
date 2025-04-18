import axios from 'axios';
import { CreateMockData } from './utils/mock-data-generator';

/**
 * Tenant Isolation Verification Test Suite
 * 
 * This test suite verifies that tenant isolation is properly implemented across all API endpoints.
 * It creates test data for multiple tenants and verifies that data cannot be accessed across tenant boundaries.
 */

interface TenantTestConfig {
  tenantId: string;
  apiKey: string;
  baseUrl: string;
}

// Configure tenants for testing
const tenants: TenantTestConfig[] = [
  {
    tenantId: 'tenant-1',
    apiKey: 'test-api-key-1',
    baseUrl: 'http://localhost:3000/api'
  },
  {
    tenantId: 'tenant-2',
    apiKey: 'test-api-key-2',
    baseUrl: 'http://localhost:3000/api'
  }
];

// List of API endpoints to test
const apiEndpoints = [
  {
    path: '/inventory/products',
    entityName: 'products',
    createMethod: 'createProducts'
  },
  {
    path: '/customers',
    entityName: 'customers',
    createMethod: 'createCustomers'
  },
  {
    path: '/purchasing/suppliers',
    entityName: 'suppliers',
    createMethod: 'createSuppliers'
  },
  {
    path: '/scheduler/shifts',
    entityName: 'shifts',
    createMethod: 'createShifts'
  },
  {
    path: '/approvals',
    entityName: 'pending',
    createMethod: 'createApprovals'
  },
  {
    path: '/purchasing/purchase-orders',
    entityName: 'orders',
    createMethod: 'createPurchaseOrders'
  }
];

// Create HTTP client with tenant-specific headers
const createTenantClient = (tenant: TenantTestConfig) => {
  return axios.create({
    baseURL: tenant.baseUrl,
    headers: {
      'Authorization': `Bearer ${tenant.apiKey}`,
      'X-Tenant-ID': tenant.tenantId
    }
  });
};

// Run isolation tests
export async function runTenantIsolationTests() {
  console.log('Running tenant isolation verification tests...');
  const results: any[] = [];

  // Create test data for each tenant
  console.log('Creating test data for each tenant...');
  for (const tenant of tenants) {
    console.log(`Creating data for tenant ${tenant.tenantId}...`);
    const mockDataGenerator = new CreateMockData(tenant.tenantId);
    
    for (const endpoint of apiEndpoints) {
      // @ts-ignore - Dynamic method call
      await mockDataGenerator[endpoint.createMethod]();
    }
  }

  // Test isolation between tenants
  console.log('Testing tenant isolation...');
  for (const endpoint of apiEndpoints) {
    console.log(`Testing isolation for ${endpoint.path}...`);
    
    // For each tenant
    for (const tenant of tenants) {
      const client = createTenantClient(tenant);
      
      try {
        // Fetch data for current tenant
        const response = await client.get(endpoint.path);
        
        // Verify data received is only for the current tenant
        if (response.data.isFallback) {
          results.push({
            endpoint: endpoint.path,
            tenant: tenant.tenantId,
            status: 'WARNING',
            message: 'Fallback data was returned, could not verify tenant isolation'
          });
          continue;
        }
        
        // Check entity data
        const entities = response.data.data[endpoint.entityName] || response.data.data;
        if (!Array.isArray(entities)) {
          results.push({
            endpoint: endpoint.path,
            tenant: tenant.tenantId,
            status: 'ERROR',
            message: `Expected array of ${endpoint.entityName}, received ${typeof entities}`
          });
          continue;
        }
        
        // Check for tenant isolation
        let isolationValid = true;
        for (const entity of entities) {
          if (entity.tenantId && entity.tenantId !== tenant.tenantId) {
            isolationValid = false;
            break;
          }
        }
        
        results.push({
          endpoint: endpoint.path,
          tenant: tenant.tenantId,
          status: isolationValid ? 'PASSED' : 'FAILED',
          message: isolationValid 
            ? 'Tenant isolation verified successfully' 
            : 'Tenant isolation breach detected - data from other tenants is visible'
        });
      } catch (error: any) {
        results.push({
          endpoint: endpoint.path,
          tenant: tenant.tenantId,
          status: 'ERROR',
          message: `Error testing endpoint: ${error.message}`
        });
      }
    }
  }

  // Output results
  console.log('\nTenant Isolation Test Results:');
  console.log('==============================');
  
  let passCount = 0;
  let failCount = 0;
  let warningCount = 0;
  let errorCount = 0;
  
  for (const result of results) {
    console.log(`${result.endpoint} (Tenant: ${result.tenant}): ${result.status}`);
    console.log(`  ${result.message}`);
    
    if (result.status === 'PASSED') passCount++;
    else if (result.status === 'FAILED') failCount++;
    else if (result.status === 'WARNING') warningCount++;
    else if (result.status === 'ERROR') errorCount++;
  }
  
  console.log('\nSummary:');
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  console.log(`Warnings: ${warningCount}`);
  console.log(`Errors: ${errorCount}`);
  
  const allPassed = failCount === 0 && errorCount === 0;
  console.log(`\nOverall Result: ${allPassed ? 'PASSED' : 'FAILED'}`);
  
  return {
    passed: passCount,
    failed: failCount,
    warnings: warningCount,
    errors: errorCount,
    results,
    allPassed
  };
}

// Execute the tests if run directly
if (require.main === module) {
  runTenantIsolationTests().catch(console.error);
}
