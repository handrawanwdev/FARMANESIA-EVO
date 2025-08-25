/**
 * Test script for the inventory categories API
 * This script tests whether our NextAuthApiSync component correctly sets the token
 */
const axios = require('axios');
const https = require('https');

// Create an axios instance
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
  httpsAgent: new https.Agent({ rejectUnauthorized: false }), // Only for local testing
  withCredentials: true // Important: include cookies in requests
});

// Test function
async function testCategoriesAPI() {
  console.log('🧪 Testing inventory categories API...');
  
  try {
    // First, attempt to call the API directly
    console.log('Attempting API call without authentication...');
    try {
      const response = await api.get('/inventory/categories');
      console.log('✅ API call succeeded without auth (unexpected):', response.data);
    } catch (error) {
      console.log('❌ API call failed without auth (expected):', error.response?.status, error.response?.data?.message);
    }
    
    console.log('\n-------------------------------------\n');
    
    // Simulate login to get a token
    console.log('Attempting to login...');
    const loginResponse = await api.post('/auth/callback/credentials', {
      email: 'admin@farmanesia.com',
      password: 'admin123'
    });
    
    console.log('Login response status:', loginResponse.status);
    
    // The cookies should now be set automatically by the browser
    
    // Try the API call again with the session
    console.log('Attempting API call with authentication...');
    const categoriesResponse = await api.get('/inventory/categories');
    
    console.log('✅ API call succeeded with auth:', categoriesResponse.status);
    console.log('Categories count:', categoriesResponse.data?.data?.length);
    
    return {
      success: true,
      message: 'Test completed successfully'
    };
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return {
      success: false,
      message: error.message,
      status: error.response?.status
    };
  }
}

// Run the test
testCategoriesAPI()
  .then(result => {
    console.log('\n-------------------------------------\n');
    console.log('Test result:', result.success ? '✅ PASSED' : '❌ FAILED');
    console.log(result.message);
    
    if (!result.success) {
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Test execution error:', error);
    process.exit(1);
  });
