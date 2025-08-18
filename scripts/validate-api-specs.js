/**
 * FARMANESIA-EVO API Specification Validator
 * 
 * This script validates API specifications against actual implementations
 * and provides a report on documentation coverage.
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const glob = require('glob');

// Simple console colors
const colors = {
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  magenta: (text) => `\x1b[35m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`
};

// Configuration
const API_DOCS_DIR = path.join(__dirname, '../docs/api-reference');
const API_IMPL_DIR = path.join(__dirname, '../pages/api');
const MODULES = ['auth', 'inventory', 'pos', 'finance', 'integration', 'customer'];

// Command line arguments
const targetModule = process.argv[2];
if (targetModule && !MODULES.includes(targetModule)) {
  console.error(colors.red(`Error: Invalid module '${targetModule}'. Available modules: ${MODULES.join(', ')}`));
  process.exit(1);
}

// Utility functions
function extractOpenAPISpec(markdownContent) {
  const yamlMatches = markdownContent.match(/```yaml([\s\S]*?)```/g);
  if (!yamlMatches) return null;

  // Combine all YAML blocks
  let combinedYaml = '';
  yamlMatches.forEach(match => {
    const yamlContent = match.replace(/```yaml|```/g, '');
    combinedYaml += yamlContent + '\n';
  });

  try {
    return yaml.load(combinedYaml);
  } catch (error) {
    console.error(colors.red('Error parsing YAML content:'), error);
    return null;
  }
}

function findAPIImplementations(moduleName) {
  const modulePath = path.join(API_IMPL_DIR, moduleName);
  
  if (!fs.existsSync(modulePath)) {
    console.warn(colors.yellow(`Warning: Implementation directory not found for module: ${moduleName}`));
    return [];
  }
  
  return glob.sync(`${modulePath}/**/*.{js,ts,tsx}`, { nodir: true });
}

function extractEndpointsFromImplementation(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const endpoints = [];
    
    // Extract HTTP methods from handler functions
    const methodPattern = /export\s+(?:default\s+)?(?:async\s+)?function\s+handler\s*\([^)]*\)\s*{[\s\S]*?(?:req\.method\s*===?\s*["'](GET|POST|PUT|DELETE|PATCH)["']|switch\s*\(\s*req\.method\s*\)\s*{[\s\S]*?(GET|POST|PUT|DELETE|PATCH))/g;
    let match;
    
    while ((match = methodPattern.exec(content)) !== null) {
      const method = match[1] || match[2];
      
      // Get the API path from the file path
      const relativePath = path.relative(API_IMPL_DIR, filePath);
      const apiPath = '/' + relativePath
        .replace(/\.[^/.]+$/, '') // Remove file extension
        .replace(/\/index$/, ''); // Handle index files
      
      endpoints.push({
        method,
        path: apiPath,
        implementation: filePath
      });
    }
    
    // Handle catch-all API handlers with multiple methods
    if (endpoints.length === 0 && content.includes('req.method')) {
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].filter(method => 
        content.includes(`req.method === '${method}'`) || 
        content.includes(`req.method === "${method}"`) ||
        content.includes(`case '${method}':`) ||
        content.includes(`case "${method}":`)
      );
      
      if (methods.length > 0) {
        const relativePath = path.relative(API_IMPL_DIR, filePath);
        const apiPath = '/' + relativePath
          .replace(/\.[^/.]+$/, '')
          .replace(/\/index$/, '');
        
        methods.forEach(method => {
          endpoints.push({
            method,
            path: apiPath,
            implementation: filePath
          });
        });
      }
    }
    
    return endpoints;
  } catch (error) {
    console.error(colors.red(`Error reading file ${filePath}:`), error);
    return [];
  }
}

function extractEndpointsFromOpenAPISpec(spec, documentPath) {
  if (!spec || !spec.paths) return [];
  
  const endpoints = [];
  
  Object.entries(spec.paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, details]) => {
      endpoints.push({
        method: method.toUpperCase(),
        path: path,
        documentation: documentPath,
        details: {
          summary: details.summary || '',
          description: details.description || '',
          parameters: details.parameters || [],
          responses: details.responses || {}
        }
      });
    });
  });
  
  return endpoints;
}

function validateEndpoints(specEndpoints, implEndpoints) {
  const results = {
    documented: 0,
    implemented: implEndpoints.length,
    missing: [],
    undocumented: [],
    match: []
  };

  // Check if implemented endpoints are documented
  implEndpoints.forEach(impl => {
    const matchingSpec = specEndpoints.find(spec => 
      spec.method === impl.method && 
      (spec.path === impl.path || `/${spec.path}` === impl.path || spec.path === impl.path.replace(/^\/api\//, '/'))
    );
    
    if (matchingSpec) {
      results.documented++;
      results.match.push({
        method: impl.method,
        path: impl.path,
        documented: true
      });
    } else {
      results.undocumented.push({
        method: impl.method,
        path: impl.path,
        implementation: impl.implementation
      });
    }
  });

  // Check if documented endpoints are implemented
  specEndpoints.forEach(spec => {
    const apiPath = spec.path.startsWith('/') ? `/api${spec.path}` : `/api/${spec.path}`;
    const matchingImpl = implEndpoints.find(impl => 
      impl.method === spec.method && 
      (impl.path === spec.path || impl.path === apiPath || impl.path === `/${spec.path}`)
    );
    
    if (!matchingImpl) {
      results.missing.push({
        method: spec.method,
        path: spec.path,
        documentation: spec.documentation
      });
    }
  });

  return results;
}

function printValidationResults(moduleName, results) {
  console.log(colors.bold(`\n=== ${moduleName.toUpperCase()} API VALIDATION ===`));
  console.log(colors.blue(`Implemented endpoints: ${results.implemented}`));
  console.log(colors.green(`Documented endpoints: ${results.documented}`));
  console.log(colors.yellow(`Undocumented endpoints: ${results.undocumented.length}`));
  console.log(colors.red(`Missing implementations: ${results.missing.length}`));
  
  const coverage = results.implemented > 0 
    ? Math.round((results.documented / results.implemented) * 100) 
    : 0;
  
  console.log(colors.bold(`Documentation coverage: ${coverage}%`));

  // Show undocumented endpoints
  if (results.undocumented.length > 0) {
    console.log(colors.yellow('\nUndocumented endpoints:'));
    results.undocumented.forEach(endpoint => {
      console.log(`  ${endpoint.method} ${endpoint.path} (${path.relative(__dirname, endpoint.implementation)})`);
    });
  }

  // Show missing implementations
  if (results.missing.length > 0) {
    console.log(colors.red('\nDocumented but not implemented:'));
    results.missing.forEach(endpoint => {
      console.log(`  ${endpoint.method} ${endpoint.path} (${path.basename(endpoint.documentation)})`);
    });
  }
}

async function validateModule(moduleName) {
  console.log(colors.blue(`Validating ${moduleName} API...`));
  
  // Read API documentation
  const docPath = path.join(API_DOCS_DIR, `${moduleName}-api.md`);
  if (!fs.existsSync(docPath)) {
    console.error(colors.red(`Error: Documentation not found for module: ${moduleName}`));
    return;
  }
  
  const markdownContent = fs.readFileSync(docPath, 'utf8');
  const specObj = extractOpenAPISpec(markdownContent);
  
  if (!specObj) {
    console.warn(colors.yellow(`Warning: No OpenAPI specification found in ${moduleName}-api.md`));
    return;
  }

  // Extract endpoints from documentation
  const specEndpoints = extractEndpointsFromOpenAPISpec(specObj, docPath);
  
  // Find API implementations
  const implementations = findAPIImplementations(moduleName);
  const implEndpoints = implementations.flatMap(extractEndpointsFromImplementation);
  
  // Validate endpoints
  const results = validateEndpoints(specEndpoints, implEndpoints);
  printValidationResults(moduleName, results);
  
  return results;
}

async function main() {
  console.log(colors.bold('FARMANESIA-EVO API SPECIFICATION VALIDATOR'));
  
  let totalDocumented = 0;
  let totalImplemented = 0;
  const summaryResults = {};
  
  try {
    if (targetModule) {
      // Validate specific module
      const results = await validateModule(targetModule);
      if (results) {
        totalDocumented += results.documented;
        totalImplemented += results.implemented;
        summaryResults[targetModule] = results;
      }
    } else {
      // Validate all modules
      for (const moduleName of MODULES) {
        const results = await validateModule(moduleName);
        if (results) {
          totalDocumented += results.documented;
          totalImplemented += results.implemented;
          summaryResults[moduleName] = results;
        }
      }
      
      // Print overall statistics
      const overallCoverage = totalImplemented > 0 
        ? Math.round((totalDocumented / totalImplemented) * 100) 
        : 0;
      
      console.log(colors.bold('\n=== OVERALL RESULTS ==='));
      console.log(colors.bold(`Total API Endpoints: ${totalImplemented}`));
      console.log(colors.bold(`Documented Endpoints: ${totalDocumented}`));
      console.log(colors.bold(`Overall Documentation Coverage: ${overallCoverage}%`));
      
      // Create a summary report in JSON format for future use
      const reportData = {
        timestamp: new Date().toISOString(),
        overallCoverage: overallCoverage,
        totalImplemented: totalImplemented,
        totalDocumented: totalDocumented,
        moduleResults: summaryResults
      };
      
      const reportPath = path.join(__dirname, '../docs/api-reference/validation-report.json');
      fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2), 'utf8');
      console.log(colors.green(`\nValidation report saved to: ${path.relative(process.cwd(), reportPath)}`));
    }
  } catch (err) {
    console.error(colors.red('Error:'), err);
    process.exit(1);
  }
}

// Run the validator
main();
