/**
 * Generate mock coverage data for testing the Service Test Coverage Dashboard
 * This script creates two files in the coverage directory:
 * 1. coverage-summary.json - Mock coverage data similar to Jest format
 * 2. test-results.json - Mock test execution results
 */

const fs = require('fs');
const path = require('path');

// Use process.stdout.write to ensure output is flushed immediately
process.stdout.write('===== MOCK COVERAGE DATA GENERATOR =====\n');
process.stdout.write(`Current working directory: ${process.cwd()}\n`);

// Ensure coverage directory exists
const coverageDir = path.join(__dirname, '..', 'coverage');
process.stdout.write(`Coverage directory path: ${coverageDir}\n`);

try {
  if (!fs.existsSync(coverageDir)) {
    process.stdout.write('Coverage directory does not exist, creating it...\n');
    fs.mkdirSync(coverageDir, { recursive: true });
    process.stdout.write(`Created directory: ${coverageDir}\n`);
  } else {
    process.stdout.write('Coverage directory already exists\n');
    
    // Check if directory is writable
    try {
      fs.accessSync(coverageDir, fs.constants.W_OK);
      process.stdout.write('Coverage directory is writable\n');
    } catch (err) {
      process.stderr.write(`Coverage directory is not writable: ${err.message}\n`);
    }
  }
} catch (err) {
  process.stderr.write(`Error with coverage directory: ${err.message}\n`);
}

// Mock coverage summary data (similar to Jest's coverage-summary.json)
const coverageSummary = {
  total: {
    lines: { total: 1200, covered: 768, skipped: 0, pct: 64 },
    statements: { total: 1450, covered: 928, skipped: 0, pct: 64 },
    functions: { total: 320, covered: 211, skipped: 0, pct: 65.94 },
    branches: { total: 280, covered: 168, skipped: 0, pct: 60 }
  },
  'services/base-service.ts': {
    lines: { total: 150, covered: 141, skipped: 0, pct: 94 },
    statements: { total: 160, covered: 150, skipped: 0, pct: 94 },
    functions: { total: 25, covered: 24, skipped: 0, pct: 96 },
    branches: { total: 45, covered: 40, skipped: 0, pct: 89 }
  },
  'services/inventory-service.ts': {
    lines: { total: 320, covered: 291, skipped: 0, pct: 91 },
    statements: { total: 350, covered: 322, skipped: 0, pct: 92 },
    functions: { total: 45, covered: 40, skipped: 0, pct: 89 },
    branches: { total: 65, covered: 51, skipped: 0, pct: 78 }
  },
  'services/finance-service.ts': {
    lines: { total: 290, covered: 252, skipped: 0, pct: 87 },
    statements: { total: 315, covered: 277, skipped: 0, pct: 88 },
    functions: { total: 40, covered: 36, skipped: 0, pct: 90 },
    branches: { total: 60, covered: 46, skipped: 0, pct: 76 }
  },
  'services/clinic-service.ts': {
    lines: { total: 310, covered: 267, skipped: 0, pct: 86 },
    statements: { total: 335, covered: 285, skipped: 0, pct: 85 },
    functions: { total: 38, covered: 33, skipped: 0, pct: 87 },
    branches: { total: 58, covered: 43, skipped: 0, pct: 74 }
  }
};

// Mock test results data in the format expected by the dashboard
const testResults = [
  {
    name: "BaseService",
    passed: true,
    failures: 0,
    duration: 0.89,
    suitesCount: 6,
    testsCount: 18
  },
  {
    name: "InventoryService",
    passed: true,
    failures: 0,
    duration: 1.23,
    suitesCount: 8,
    testsCount: 24
  },
  {
    name: "FinanceService",
    passed: false,
    failures: 1,
    duration: 1.05,
    suitesCount: 7,
    testsCount: 20
  },
  {
    name: "ClinicService",
    passed: true,
    failures: 0,
    duration: 1.11,
    suitesCount: 7,
    testsCount: 22
  },
  {
    name: "Integration Tests",
    passed: false,
    failures: 2,
    duration: 1.76,
    suitesCount: 3,
    testsCount: 6
  }
];

// Create a combined test results data object
const testResultsData = {
  testResults,
  integrationTests: {
    numTotal: 10,
    numPassed: 8,
    numFailed: 2,
    passRate: 80,
    tests: [
      { name: "prescription-to-payment", status: "passed", duration: 3200 },
      { name: "inventory-check-to-order", status: "passed", duration: 2800 },
      { name: "patient-registration-to-billing", status: "failed", duration: 4100, 
        error: "Timeout waiting for billing confirmation" },
      { name: "medicine-dispensing-workflow", status: "passed", duration: 2500 }
    ]
  }
};

// Write coverage summary to file
const coverageSummaryPath = path.join(coverageDir, 'coverage-summary.json');
process.stdout.write(`Writing coverage summary to: ${coverageSummaryPath}\n`);

try {
  fs.writeFileSync(coverageSummaryPath, JSON.stringify(coverageSummary, null, 2), 'utf8');
  process.stdout.write('\u2705 Successfully wrote coverage summary file\n');
} catch (err) {
  process.stderr.write(`Error writing coverage summary file: ${err.message}\n`);
}

// Write test results to file
const testResultsPath = path.join(coverageDir, 'test-results.json');
process.stdout.write(`Writing test results to: ${testResultsPath}\n`);

try {
  fs.writeFileSync(testResultsPath, JSON.stringify(testResultsData, null, 2), 'utf8');
  process.stdout.write('\u2705 Successfully wrote test results file\n');
} catch (err) {
  process.stderr.write(`Error writing test results file: ${err.message}\n`);
}

// List files in coverage directory to verify
try {
  const files = fs.readdirSync(coverageDir);
  process.stdout.write(`Files in coverage directory: ${JSON.stringify(files)}\n`);
} catch (error) {
  process.stderr.write(`Error listing files in coverage directory: ${error.message}\n`);
}

process.stdout.write('===== MOCK COVERAGE DATA GENERATION COMPLETE =====\n');
