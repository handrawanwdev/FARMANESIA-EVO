#!/usr/bin/env node

/**
 * FARMANESIA-EVO API Test Runner
 * 
 * This script runs comprehensive tests on all API endpoints to verify:
 * - Proper functionality
 * - Multi-tenant isolation
 * - Error handling
 * - Offline support
 * 
 * Maintains consistent red-orange color scheme across all modules
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const API_MODULES = [
  'inventory',
  'customers',
  'purchasing',
  'scheduler',
  'approvals',
  'finance'
];

// Colors for console output - using red-orange theme
const COLORS = {
  RED: '\x1b[31m',
  ORANGE: '\x1b[38;5;208m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  RESET: '\x1b[0m',
  BOLD: '\x1b[1m'
};

// Log with themed colors
function log(message, color = COLORS.RESET) {
  console.log(`${color}${message}${COLORS.RESET}`);
}

// Print header
log('', COLORS.RESET);
log('╔════════════════════════════════════════════════════════════╗', COLORS.ORANGE);
log('║               FARMANESIA-EVO API TEST RUNNER               ║', COLORS.ORANGE);
log('║                                                            ║', COLORS.ORANGE);
log('║  Testing API endpoints with multi-tenant isolation checks  ║', COLORS.ORANGE);
log('╚════════════════════════════════════════════════════════════╝', COLORS.ORANGE);
log('', COLORS.RESET);

// Find all API test files
const testDir = path.join(__dirname, 'api');
const testFiles = [];

function findTestFiles(dir, module) {
  if (!fs.existsSync(dir)) return;
  
  const files = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const file of files) {
    const fullPath = path.join(dir, file.name);
    
    if (file.isDirectory()) {
      findTestFiles(fullPath, module || file.name);
    } else if (file.name.endsWith('.test.ts') || file.name.endsWith('.test.js')) {
      testFiles.push({
        path: fullPath,
        module: module || 'general',
        name: file.name
      });
    }
  }
}

findTestFiles(testDir);

// Group tests by module
const moduleTests = {};
API_MODULES.forEach(module => {
  moduleTests[module] = testFiles.filter(file => 
    file.path.includes(`/${module}/`) || 
    file.module === module
  );
});

// Add any tests not covered by modules
const otherTests = testFiles.filter(file => 
  !API_MODULES.some(module => 
    file.path.includes(`/${module}/`) || 
    file.module === module
  )
);

if (otherTests.length > 0) {
  moduleTests['other'] = otherTests;
}

// Run tests by module
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

for (const [module, tests] of Object.entries(moduleTests)) {
  if (tests.length === 0) continue;
  
  log(`\n${COLORS.BOLD}Testing ${module} API endpoints (${tests.length} test files)${COLORS.RESET}\n`);
  
  for (const test of tests) {
    log(`  Running ${test.name}...`, COLORS.YELLOW);
    
    try {
      execSync(`npx jest ${test.path} --silent`, { stdio: 'pipe' });
      log(`  ✓ ${test.name} passed`, COLORS.GREEN);
      passedTests++;
    } catch (error) {
      log(`  ✗ ${test.name} failed`, COLORS.RED);
      log(`    ${error.message.split('\n')[0]}`, COLORS.RED);
      failedTests++;
    }
    
    totalTests++;
  }
}

// Print summary
log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', COLORS.ORANGE);
log(`${COLORS.BOLD}Test Summary:${COLORS.RESET}`);
log(`  Total Tests: ${totalTests}`);
log(`  Passed: ${passedTests}`, COLORS.GREEN);
log(`  Failed: ${failedTests}`, COLORS.RED);
log(`  Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', COLORS.ORANGE);

// Exit with appropriate code
process.exit(failedTests > 0 ? 1 : 0);
