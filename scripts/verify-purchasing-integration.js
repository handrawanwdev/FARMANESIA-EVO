/**
 * Test script for verifying purchasing module integration with other modules
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const writeFile = promisify(fs.writeFile);
const BASE_URL = 'http://localhost:7072'; // Port adjusted for FARMANESIA frontend

/**
 * Test result tracking
 */
const testResults = {
  totalTests: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  results: []
};

/**
 * Helper function for running a test
 */
async function runTest(name, testFn) {
  testResults.totalTests++;
  console.log(`\n🧪 Running test: ${name}`);
  try {
    const startTime = Date.now();
    const result = await testFn();
    const duration = Date.now() - startTime;
    
    if (result === true) {
      testResults.passed++;
      testResults.results.push({ name, status: 'passed', duration });
      console.log(`✅ Test passed: ${name} (${duration}ms)`);
      return true;
    } else {
      testResults.failed++;
      testResults.results.push({ name, status: 'failed', duration, error: result?.error || 'Test returned false' });
      console.log(`❌ Test failed: ${name} (${duration}ms)`);
      console.log('   Error:', result?.error || 'Test returned false');
      return false;
    }
  } catch (err) {
    testResults.failed++;
    testResults.results.push({ name, status: 'failed', error: err.message });
    console.log(`❌ Test failed with error: ${name}`);
    console.log('   Error:', err.message);
    return false;
  }
}

/**
 * Test toast-utils.ts
 */
async function testToastUtils() {
  try {
    const toastUtilsPath = path.join(__dirname, '../modules/purchasing/utils/toast-utils.ts');
    if (!fs.existsSync(toastUtilsPath)) {
      return { error: 'toast-utils.ts file not found' };
    }
    
    const contents = fs.readFileSync(toastUtilsPath, 'utf8');
    if (!contents.includes('export const showToast')) {
      return { error: 'showToast function not exported from toast-utils.ts' };
    }
    
    return true;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Test finance-integration.ts uses the shared toast utility
 */
async function testFinanceIntegrationUsesToastUtil() {
  try {
    const filePath = path.join(__dirname, '../modules/purchasing/utils/finance-integration.ts');
    if (!fs.existsSync(filePath)) {
      return { error: 'finance-integration.ts file not found' };
    }
    
    const contents = fs.readFileSync(filePath, 'utf8');
    if (!contents.includes("import { showToast } from './toast-utils'")) {
      return { error: 'finance-integration.ts does not import showToast from toast-utils' };
    }
    
    return true;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Test pos-integration.ts uses the shared toast utility
 */
async function testPosIntegrationUsesToastUtil() {
  try {
    const filePath = path.join(__dirname, '../modules/purchasing/utils/pos-integration.ts');
    if (!fs.existsSync(filePath)) {
      return { error: 'pos-integration.ts file not found' };
    }
    
    const contents = fs.readFileSync(filePath, 'utf8');
    if (!contents.includes("import { showToast } from './toast-utils'")) {
      return { error: 'pos-integration.ts does not import showToast from toast-utils' };
    }
    
    return true;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Test integration-tester.ts has valid error handling
 */
async function testIntegrationTesterErrorHandling() {
  try {
    const filePath = path.join(__dirname, '../modules/purchasing/utils/integration-tester.ts');
    if (!fs.existsSync(filePath)) {
      return { error: 'integration-tester.ts file not found' };
    }
    
    const contents = fs.readFileSync(filePath, 'utf8');
    if (!contents.includes('catch (error: any)')) {
      return { error: 'integration-tester.ts does not have proper error typing (error: any)' };
    }
    
    if (!contents.includes('error?.message')) {
      return { error: 'integration-tester.ts does not use optional chaining for error.message' };
    }
    
    return true;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Test integration-tester.ts has valid endpoint URLs
 */
async function testIntegrationTesterValidEndpoints() {
  try {
    const filePath = path.join(__dirname, '../modules/purchasing/utils/integration-tester.ts');
    if (!fs.existsSync(filePath)) {
      return { error: 'integration-tester.ts file not found' };
    }
    
    const contents = fs.readFileSync(filePath, 'utf8');
    const validEndpoints = [
      '/api/pos/analytics/top-selling-products',
      '/api/purchasing/orders/optimize',
      '/api/purchasing/orders?limit=1&sortBy=created_at'
    ];
    
    for (const endpoint of validEndpoints) {
      if (!contents.includes(endpoint)) {
        return { error: `integration-tester.ts is missing endpoint ${endpoint}` };
      }
    }
    
    return true;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Run all tests
 */
async function runTests() {
  console.log('🔍 Starting Purchasing Integration Tests');
  console.log('======================================');
  
  await runTest('Toast Utils Module', testToastUtils);
  await runTest('Finance Integration uses Toast Utils', testFinanceIntegrationUsesToastUtil);
  await runTest('POS Integration uses Toast Utils', testPosIntegrationUsesToastUtil);
  await runTest('Integration Tester Error Handling', testIntegrationTesterErrorHandling);
  await runTest('Integration Tester Valid Endpoints', testIntegrationTesterValidEndpoints);
  
  // Print summary
  console.log('\n📊 Test Summary');
  console.log('======================================');
  console.log(`Total Tests: ${testResults.totalTests}`);
  console.log(`Passed: ${testResults.passed} ✅`);
  console.log(`Failed: ${testResults.failed} ❌`);
  console.log(`Skipped: ${testResults.skipped} ⏭️`);
  
  // Write report to file
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalTests: testResults.totalTests,
      passed: testResults.passed,
      failed: testResults.failed,
      skipped: testResults.skipped,
    },
    results: testResults.results
  };
  
  await writeFile(
    path.join(__dirname, '../tests/integration-test-results.json'), 
    JSON.stringify(report, null, 2)
  );
  
  console.log('\n📝 Report written to tests/integration-test-results.json');
  
  return testResults.failed === 0;
}

// Run tests if directly executed
if (require.main === module) {
  runTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(err => {
      console.error('Error running tests:', err);
      process.exit(1);
    });
}

module.exports = {
  runTests
};
