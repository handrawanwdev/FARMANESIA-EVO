#!/usr/bin/env node
/**
 * CI Test Runner for Services
 * 
 * This script runs service tests optimized for CI environments
 * with coverage reporting and threshold validation.
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration
const TEST_DIR = path.resolve(__dirname, '../tests/services');
const INTEGRATION_TEST_DIR = path.resolve(__dirname, '../tests/integration');
const COVERAGE_THRESHOLD = {
  statements: 80,
  branches: 70,
  functions: 80,
  lines: 80,
};

// Parse arguments
const args = process.argv.slice(2);
const options = {
  skipIntegration: args.includes('--skip-integration'),
  reporter: args.find(arg => arg.startsWith('--reporter='))?.split('=')[1] || 'default',
  ci: args.includes('--ci') || process.env.CI === 'true',
  outputFile: args.find(arg => arg.startsWith('--output='))?.split('=')[1] || null,
};

// Service categories to test
const serviceCategories = [
  { name: 'Base Service', pattern: 'base-service.test' },
  { name: 'Inventory Service', pattern: 'inventory-service.test' },
  { name: 'Finance Service', pattern: 'finance-service.test' },
  { name: 'Clinic Service', pattern: 'clinic-service.test' },
  { name: 'Integration Tests', pattern: '../integration/services-integration.test', skipIfRequested: true },
];

// Log with timestamp
function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

// Run Jest with specific configuration
function runJest(testPattern, options = {}) {
  const jestArgs = [
    `--testMatch=**/${testPattern}.(ts|js)`,
    '--coverage',
    `--coverageReporters=${options.ci ? 'json-summary,lcov' : 'text-summary,lcov'}`,
    options.outputFile ? `--outputFile=${options.outputFile}` : '',
    options.ci ? '--runInBand' : '',
    options.ci ? '--ci' : '',
    '--testTimeout=30000',
    `--reporters=${options.reporter}`,
  ].filter(Boolean);
  
  const command = `npx jest ${jestArgs.join(' ')}`;
  log(`Running command: ${command}`);
  
  try {
    execSync(command, { stdio: 'inherit' });
    return true;
  } catch (error) {
    log(`Test execution failed with exit code ${error.status}`);
    return false;
  }
}

// Validate coverage against thresholds
function validateCoverage() {
  if (!options.ci) return true;
  
  try {
    const coveragePath = path.resolve(__dirname, '../coverage/coverage-summary.json');
    
    if (!fs.existsSync(coveragePath)) {
      log('Coverage report not found. Skipping validation.');
      return false;
    }
    
    const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
    const total = coverage.total;
    
    log('Coverage summary:');
    log(`- Statements: ${total.statements.pct}% (threshold: ${COVERAGE_THRESHOLD.statements}%)`);
    log(`- Branches: ${total.branches.pct}% (threshold: ${COVERAGE_THRESHOLD.branches}%)`);
    log(`- Functions: ${total.functions.pct}% (threshold: ${COVERAGE_THRESHOLD.functions}%)`);
    log(`- Lines: ${total.lines.pct}% (threshold: ${COVERAGE_THRESHOLD.lines}%)`);
    
    // Check if coverage meets thresholds
    const isValid = 
      total.statements.pct >= COVERAGE_THRESHOLD.statements &&
      total.branches.pct >= COVERAGE_THRESHOLD.branches &&
      total.functions.pct >= COVERAGE_THRESHOLD.functions &&
      total.lines.pct >= COVERAGE_THRESHOLD.lines;
    
    if (!isValid) {
      log('Coverage is below thresholds!');
    } else {
      log('Coverage meets all thresholds.');
    }
    
    return isValid;
  } catch (error) {
    log(`Error validating coverage: ${error.message}`);
    return false;
  }
}

// Main function
async function main() {
  log('Starting service tests CI run');
  
  let allTestsPassed = true;
  const startTime = Date.now();
  
  // Run each service category
  for (const category of serviceCategories) {
    if (category.skipIfRequested && options.skipIntegration) {
      log(`Skipping ${category.name}`);
      continue;
    }
    
    log(`Running ${category.name} tests`);
    const categoryPassed = runJest(category.pattern, options);
    
    if (!categoryPassed) {
      allTestsPassed = false;
      if (options.ci) {
        log(`${category.name} tests failed, but continuing with other categories`);
      } else {
        log(`${category.name} tests failed, exiting`);
        process.exit(1);
      }
    }
  }
  
  // Validate coverage
  const coverageValid = validateCoverage();
  
  // Calculate duration
  const duration = (Date.now() - startTime) / 1000;
  log(`Test run completed in ${duration.toFixed(2)}s`);
  
  // Exit with appropriate code
  if (!allTestsPassed || (options.ci && !coverageValid)) {
    log('Test run failed due to test failures or insufficient coverage');
    process.exit(1);
  } else {
    log('All tests passed successfully');
    process.exit(0);
  }
}

// Execute main function
main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
