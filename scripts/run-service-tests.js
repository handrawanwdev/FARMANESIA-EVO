/**
 * Service Tests Runner
 * 
 * This script provides a convenient way to run service tests with various options
 * for filtering, watching, and reporting. It also supports generating coverage reports
 * for the Test Coverage Dashboard.
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration
const TEST_DIR = path.resolve(__dirname, '../tests/services');
const INTEGRATION_TEST_DIR = path.resolve(__dirname, '../tests/integration');
const COVERAGE_DIR = path.resolve(__dirname, '../coverage');
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const DEFAULT_REPORTER = 'default';
const JEST_RESULTS_FILE = path.join(COVERAGE_DIR, 'jest-results.json');

// Command-line arguments
const args = process.argv.slice(2);
const options = {
  watch: args.includes('--watch') || args.includes('-w'),
  coverage: args.includes('--coverage') || args.includes('-c'),
  verbose: args.includes('--verbose') || args.includes('-v'),
  integration: args.includes('--integration') || args.includes('-i'),
  dashboard: args.includes('--dashboard') || args.includes('-d'),
  mockData: args.includes('--mock-data') || args.includes('-m'),
  reporter: args.find(arg => arg.startsWith('--reporter='))?.split('=')[1] || DEFAULT_REPORTER,
  filter: args.find(arg => !arg.startsWith('-')),
  ci: args.includes('--ci') || process.env.CI === 'true'
};

// Get available test files
function getTestFiles() {
  const dir = options.integration ? INTEGRATION_TEST_DIR : TEST_DIR;
  try {
    return fs.readdirSync(dir)
      .filter(file => file.endsWith('.test.ts') || file.endsWith('.test.js'))
      .map(file => path.join(dir, file));
  } catch (err) {
    console.error(`Error reading test directory ${dir}:`, err.message);
    return [];
  }
}

/**
 * Ensure coverage directory exists
 */
function ensureCoverageDir() {
  if (!fs.existsSync(COVERAGE_DIR)) {
    fs.mkdirSync(COVERAGE_DIR, { recursive: true });
  }
}

// Build Jest command
function buildJestCommand() {
  const testFiles = getTestFiles();
  
  if (options.filter) {
    const filteredFiles = testFiles.filter(file => 
      path.basename(file).toLowerCase().includes(options.filter.toLowerCase())
    );
    if (filteredFiles.length === 0) {
      console.warn(`No test files found matching filter "${options.filter}"`);
      process.exit(1);
    }
    testFiles.length = 0;
    filteredFiles.forEach(file => testFiles.push(file));
  }
  
  if (testFiles.length === 0) {
    console.error('No test files found!');
    process.exit(1);
  }
  
  const command = [
    'npx jest',
    ...testFiles,
    `--testTimeout=${DEFAULT_TIMEOUT}`,
    `--reporters=${options.reporter}`,
    options.watch ? '--watch' : '',
    options.coverage ? '--coverage' : '',
    options.verbose ? '--verbose' : '',
    options.dashboard || options.ci ? '--json --outputFile=' + JEST_RESULTS_FILE : '',
  ].filter(Boolean).join(' ');
  
  return command;
}

// Run tests
function runTests() {
  // If we're only generating mock data, skip running tests
  if (options.mockData && options.dashboard) {
    console.log('Generating mock data for Test Coverage Dashboard without running tests...');
    ensureCoverageDir();
    generateDashboardData();
    return;
  }

  console.log(`Running ${options.integration ? 'integration' : 'service'} tests...`);
  
  if (options.filter) {
    console.log(`Filtering tests by: ${options.filter}`);
  }
  
  if (options.dashboard) {
    console.log('Running in dashboard mode - will generate results for Test Coverage Dashboard');
    ensureCoverageDir();
  }
  
  const command = buildJestCommand();
  console.log(`\nExecuting: ${command}\n`);
  
  try {
    execSync(command, { stdio: 'inherit' });
    console.log('\nTests completed successfully!');
    
    // Generate coverage dashboard data if requested
    if (options.dashboard && options.coverage) {
      console.log('\nGenerating coverage dashboard data...');
      generateDashboardData();
    }
  } catch (error) {
    console.error('\nTests failed with errors.');
    
    if (options.dashboard && options.coverage) {
      console.log('\nGenerating coverage dashboard data despite test failures...');
      generateDashboardData();
    }
    
    process.exit(1);
  }
}

/**
 * Generate dashboard data by running the coverage script
 */
function generateDashboardData() {
  try {
    let generateCommand = 'node scripts/generate-test-coverage.js';
    
    // Add command flags
    if (options.ci) generateCommand += ' --ci';
    if (options.mockData) generateCommand += ' --mock-data';
    if (options.verbose) generateCommand += ' --verbose';
    
    console.log(`Executing: ${generateCommand}`);
    execSync(generateCommand, { stdio: 'inherit' });
    console.log('\n✅ Coverage dashboard data generated successfully');
    console.log('You can now view the coverage dashboard at http://localhost:7072/admin/test-coverage');
  } catch (error) {
    console.error('\n❌ Error generating coverage dashboard data:', error.message);
  }
}

// Display help
function displayHelp() {
  console.log(`
Service Tests Runner

Usage: node run-service-tests.js [options] [filter]

Options:
  --watch, -w       Watch mode - rerun tests on file changes
  --coverage, -c    Generate code coverage report
  --verbose, -v     Run tests in verbose mode
  --integration, -i Run integration tests instead of unit tests
  --dashboard, -d   Generate data for Test Coverage Dashboard
  --mock-data, -m   Generate mock coverage data without running tests
  --ci              Run in CI mode (minimal output)
  --reporter=name   Specify Jest reporter (default: "default")
  
Examples:
  node run-service-tests.js                     # Run all service tests
  node run-service-tests.js inventory           # Run tests with "inventory" in the filename
  node run-service-tests.js -w -c               # Run all tests with coverage in watch mode
  node run-service-tests.js -i                  # Run integration tests
  node run-service-tests.js -c -d               # Generate coverage report for dashboard
  node run-service-tests.js -m -d               # Generate mock coverage data for dashboard
  `);
}

// Main
if (args.includes('--help') || args.includes('-h')) {
  displayHelp();
} else {
  runTests();
}
