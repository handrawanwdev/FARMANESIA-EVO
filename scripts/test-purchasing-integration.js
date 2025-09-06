/**
 * Manual integration test script for purchasing module
 * Tests all CRUD operations and validations
 */

const https = require('https');
const http = require('http');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TEST_TENANT = 'test-tenant';

// Test data
const testSupplier = {
  name: 'Test Supplier Integration',
  company_name: 'Test Supplier Company',
  email: 'test-supplier@integration.com',
  phone: '+1234567890',
  address: '123 Integration Test Street',
  city: 'Test City',
  province: 'Test Province',
  postal_code: '12345',
  country: 'Indonesia',
  tax_number: 'TAX123456789',
  payment_terms: 'NET 30',
  credit_limit: 1000000,
  notes: 'Test supplier for integration testing'
};

const testPurchaseOrder = {
  supplier_id: null, // Will be set after supplier creation
  order_date: new Date().toISOString(),
  expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  status: 'draft',
  notes: 'Test purchase order for integration',
  items: [
    {
      product_id: 'test-product-1',
      quantity_ordered: 10,
      unit_cost: 50000,
      total_cost: 500000
    },
    {
      product_id: 'test-product-2',
      quantity_ordered: 5,
      unit_cost: 100000,
      total_cost: 500000
    }
  ]
};

// Utility function to make HTTP requests
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'x-tenant-id': TEST_TENANT,
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsedBody = JSON.parse(body);
          resolve({
            statusCode: res.statusCode,
            data: parsedBody,
            headers: res.headers
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            data: body,
            headers: res.headers
          });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, passed, message = '') {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${name}${message ? ': ' + message : ''}`);
  
  testResults.tests.push({ name, passed, message });
  if (passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
}

// Main test execution
async function runIntegrationTests() {
  console.log('🚀 Starting Purchasing Module Integration Tests\n');
  
  let createdSupplierId = null;
  let createdPurchaseOrderId = null;

  try {
    // Test 1: Create Supplier
    console.log('📝 Testing Supplier CRUD Operations...');
    
    try {
      const createSupplierResponse = await makeRequest('POST', '/api/purchasing/suppliers', testSupplier);
      
      if (createSupplierResponse.statusCode === 201 && createSupplierResponse.data.success) {
        createdSupplierId = createSupplierResponse.data.data.id;
        logTest('Create Supplier', true, `Created supplier with ID: ${createdSupplierId}`);
      } else {
        logTest('Create Supplier', false, `Status: ${createSupplierResponse.statusCode}, Response: ${JSON.stringify(createSupplierResponse.data)}`);
      }
    } catch (error) {
      logTest('Create Supplier', false, `Error: ${error.message}`);
    }

    // Test 2: List Suppliers
    try {
      const listSuppliersResponse = await makeRequest('GET', '/api/purchasing/suppliers?page=1&limit=10');
      
      if (listSuppliersResponse.statusCode === 200 && listSuppliersResponse.data.success) {
        logTest('List Suppliers', true, `Found ${listSuppliersResponse.data.data.length} suppliers`);
      } else {
        logTest('List Suppliers', false, `Status: ${listSuppliersResponse.statusCode}`);
      }
    } catch (error) {
      logTest('List Suppliers', false, `Error: ${error.message}`);
    }

    // Test 3: Update Supplier
    if (createdSupplierId) {
      try {
        const updateData = {
          name: 'Updated Test Supplier Integration',
          credit_limit: 1500000
        };
        
        const updateSupplierResponse = await makeRequest('PUT', `/api/purchasing/suppliers?id=${createdSupplierId}`, updateData);
        
        if (updateSupplierResponse.statusCode === 200 && updateSupplierResponse.data.success) {
          logTest('Update Supplier', true, 'Supplier updated successfully');
        } else {
          logTest('Update Supplier', false, `Status: ${updateSupplierResponse.statusCode}`);
        }
      } catch (error) {
        logTest('Update Supplier', false, `Error: ${error.message}`);
      }
    }

    // Test 4: Supplier Validation
    try {
      const invalidSupplier = {
        email: 'invalid-email',
        credit_limit: -1000
      };
      
      const validationResponse = await makeRequest('POST', '/api/purchasing/suppliers', invalidSupplier);
      
      if (validationResponse.statusCode === 400) {
        logTest('Supplier Validation', true, 'Validation errors caught correctly');
      } else {
        logTest('Supplier Validation', false, `Expected 400, got ${validationResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Supplier Validation', false, `Error: ${error.message}`);
    }

    // Test 5: Create Purchase Order
    console.log('\n📋 Testing Purchase Order CRUD Operations...');
    
    if (createdSupplierId) {
      testPurchaseOrder.supplier_id = createdSupplierId;
    }
    
    try {
      const createPOResponse = await makeRequest('POST', '/api/purchasing/purchase-orders', testPurchaseOrder);
      
      if (createPOResponse.statusCode === 201 && createPOResponse.data.success) {
        createdPurchaseOrderId = createPOResponse.data.data.id;
        logTest('Create Purchase Order', true, `Created PO with ID: ${createdPurchaseOrderId}`);
      } else {
        logTest('Create Purchase Order', false, `Status: ${createPOResponse.statusCode}, Response: ${JSON.stringify(createPOResponse.data)}`);
      }
    } catch (error) {
      logTest('Create Purchase Order', false, `Error: ${error.message}`);
    }

    // Test 6: List Purchase Orders
    try {
      const listPOResponse = await makeRequest('GET', '/api/purchasing/purchase-orders?page=1&limit=10');
      
      if (listPOResponse.statusCode === 200 && listPOResponse.data.success) {
        logTest('List Purchase Orders', true, `Found ${listPOResponse.data.data.length} purchase orders`);
      } else {
        logTest('List Purchase Orders', false, `Status: ${listPOResponse.statusCode}`);
      }
    } catch (error) {
      logTest('List Purchase Orders', false, `Error: ${error.message}`);
    }

    // Test 7: Update Purchase Order Status
    if (createdPurchaseOrderId) {
      try {
        const updatePOData = {
          status: 'approved',
          notes: 'Purchase order approved for testing'
        };
        
        const updatePOResponse = await makeRequest('PUT', `/api/purchasing/purchase-orders?id=${createdPurchaseOrderId}`, updatePOData);
        
        if (updatePOResponse.statusCode === 200 && updatePOResponse.data.success) {
          logTest('Update Purchase Order', true, 'Purchase order updated successfully');
        } else {
          logTest('Update Purchase Order', false, `Status: ${updatePOResponse.statusCode}`);
        }
      } catch (error) {
        logTest('Update Purchase Order', false, `Error: ${error.message}`);
      }
    }

    // Test 8: Purchase Order Validation
    try {
      const invalidPO = {
        order_date: 'invalid-date',
        items: []
      };
      
      const validationPOResponse = await makeRequest('POST', '/api/purchasing/purchase-orders', invalidPO);
      
      if (validationPOResponse.statusCode === 400) {
        logTest('Purchase Order Validation', true, 'Validation errors caught correctly');
      } else {
        logTest('Purchase Order Validation', false, `Expected 400, got ${validationPOResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Purchase Order Validation', false, `Error: ${error.message}`);
    }

    // Test 9: Filter Purchase Orders
    try {
      const filterResponse = await makeRequest('GET', '/api/purchasing/purchase-orders?status=approved&page=1&limit=10');
      
      if (filterResponse.statusCode === 200) {
        logTest('Filter Purchase Orders', true, 'Filtering by status works');
      } else {
        logTest('Filter Purchase Orders', false, `Status: ${filterResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Filter Purchase Orders', false, `Error: ${error.message}`);
    }

    // Test 10: Authentication Test (without proper headers)
    try {
      const noAuthResponse = await makeRequest('GET', '/api/purchasing/suppliers', null, { 'x-tenant-id': '' });
      
      if (noAuthResponse.statusCode === 401) {
        logTest('Authentication Check', true, 'Unauthorized requests properly rejected');
      } else {
        logTest('Authentication Check', false, `Expected 401, got ${noAuthResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Authentication Check', false, `Error: ${error.message}`);
    }

    // Test 11: Invalid Method Test
    try {
      const invalidMethodResponse = await makeRequest('PATCH', '/api/purchasing/suppliers');
      
      if (invalidMethodResponse.statusCode === 405) {
        logTest('Invalid Method Check', true, 'Invalid methods properly rejected');
      } else {
        logTest('Invalid Method Check', false, `Expected 405, got ${invalidMethodResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Invalid Method Check', false, `Error: ${error.message}`);
    }

    // Cleanup: Delete test supplier
    if (createdSupplierId) {
      try {
        const deleteResponse = await makeRequest('DELETE', `/api/purchasing/suppliers?id=${createdSupplierId}`);
        
        if (deleteResponse.statusCode === 200) {
          logTest('Cleanup - Delete Supplier', true, 'Test supplier deleted successfully');
        } else {
          logTest('Cleanup - Delete Supplier', false, `Status: ${deleteResponse.statusCode}`);
        }
      } catch (error) {
        logTest('Cleanup - Delete Supplier', false, `Error: ${error.message}`);
      }
    }

  } catch (error) {
    console.error('❌ Test execution failed:', error);
  }

  // Print summary
  console.log('\n📊 Test Summary:');
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);

  if (testResults.failed > 0) {
    console.log('\n❌ Failed Tests:');
    testResults.tests.filter(t => !t.passed).forEach(test => {
      console.log(`   - ${test.name}: ${test.message}`);
    });
  }

  console.log('\n🏁 Integration tests completed!');
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Check if server is running
async function checkServer() {
  try {
    const response = await makeRequest('GET', '/api/health');
    return response.statusCode < 500;
  } catch (error) {
    return false;
  }
}

// Main execution
async function main() {
  console.log('🔍 Checking if server is running...');
  
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log('⚠️  Server is not running on localhost:3000');
    console.log('💡 Please start the development server with: npm run dev');
    console.log('💡 Then run this test script again');
    process.exit(1);
  }
  
  console.log('✅ Server is running, starting tests...\n');
  await runIntegrationTests();
}

// Run the tests
main().catch(console.error);
