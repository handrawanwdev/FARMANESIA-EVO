/**
 * Simple test script for Migration Dashboard API endpoints
 * 
 * Run this script using: node scripts/test-migration-apis.js
 */

const axios = require('axios');
const chalk = require('chalk');

// Base URL for local development
const BASE_URL = 'http://localhost:3000';

// Test session token (Replace with a valid admin session token when testing)
const TEST_TOKEN = 'mock_admin_session_token';

// Helper for making authenticated requests
async function apiRequest(method, endpoint, data = null) {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json',
      },
    };

    let response;
    if (method === 'GET') {
      response = await axios.get(`${BASE_URL}${endpoint}`, config);
    } else if (method === 'POST') {
      response = await axios.post(`${BASE_URL}${endpoint}`, data, config);
    }

    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    };
  }
}

// Test functions for each endpoint
async function testSequelizeStatus() {
  console.log(chalk.blue('Testing GET /api/admin/sequelize-status'));
  const result = await apiRequest('GET', '/api/admin/sequelize-status');
  
  if (result.success) {
    console.log(chalk.green('✓ Success:', JSON.stringify(result.data)));
  } else {
    console.log(chalk.red('✗ Failed:', result.status, result.message));
  }
}

async function testToggleSequelize() {
  console.log(chalk.blue('Testing POST /api/admin/toggle-sequelize'));
  
  // Test activating Sequelize
  let result = await apiRequest('POST', '/api/admin/toggle-sequelize', { useSequelize: true });
  
  if (result.success) {
    console.log(chalk.green('✓ Success (activate):', JSON.stringify(result.data)));
  } else {
    console.log(chalk.red('✗ Failed (activate):', result.status, result.message));
  }
  
  // Wait a bit before next request
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Test deactivating Sequelize (with warning that this is usually not recommended)
  result = await apiRequest('POST', '/api/admin/toggle-sequelize', { useSequelize: false });
  
  if (result.success) {
    console.log(chalk.green('✓ Success (deactivate):', JSON.stringify(result.data)));
  } else {
    console.log(chalk.red('✗ Failed (deactivate):', result.status, result.message));
  }
  
  // Set it back to true (recommended state)
  await apiRequest('POST', '/api/admin/toggle-sequelize', { useSequelize: true });
}

async function testPerformanceStats() {
  console.log(chalk.blue('Testing GET /api/admin/performance-stats'));
  const result = await apiRequest('GET', '/api/admin/performance-stats');
  
  if (result.success) {
    console.log(chalk.green('✓ Success:'));
    console.log('  Prisma operations:', result.data.prisma.operations);
    console.log('  Sequelize operations:', result.data.sequelize.operations);
    console.log('  Comparison ratio:', result.data.comparison.operationsRatio);
  } else {
    console.log(chalk.red('✗ Failed:', result.status, result.message));
  }
}

async function testPerformanceLogs() {
  console.log(chalk.blue('Testing GET /api/admin/performance-logs'));
  const result = await apiRequest('GET', '/api/admin/performance-logs');
  
  if (result.success) {
    console.log(chalk.green('✓ Success:'));
    console.log('  Timestamps:', result.data.timestamps.length);
    console.log('  Performance data points:', result.data.prismaPerformance.length);
    console.log('  Recent requests:', result.data.recentRequests.length);
  } else {
    console.log(chalk.red('✗ Failed:', result.status, result.message));
  }
}

async function testResetPerformanceStats() {
  console.log(chalk.blue('Testing POST /api/admin/reset-performance-stats'));
  console.log(chalk.yellow('Warning: This will reset all performance data!'));
  
  // Uncomment the line below to actually test the reset functionality
  // const result = await apiRequest('POST', '/api/admin/reset-performance-stats');
  
  const result = { success: false, message: 'Test skipped to preserve data' };
  
  if (result.success) {
    console.log(chalk.green('✓ Success:', JSON.stringify(result.data)));
  } else {
    console.log(chalk.yellow('⚠ Skipped:', result.message));
  }
}

// Run all tests
async function runAllTests() {
  console.log(chalk.cyan('=== Testing Migration Dashboard APIs ==='));
  
  await testSequelizeStatus();
  console.log();
  
  await testPerformanceStats();
  console.log();
  
  await testPerformanceLogs();
  console.log();
  
  await testToggleSequelize();
  console.log();
  
  await testResetPerformanceStats();
  console.log();
  
  console.log(chalk.cyan('=== Testing Complete ==='));
}

// Execute tests
runAllTests().catch(error => {
  console.error(chalk.red('Error running tests:'), error);
});
