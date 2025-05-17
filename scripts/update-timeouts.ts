import fs from 'fs';
import path from 'path';

// Path to the API directory
const API_DIR = path.join(process.cwd(), 'pages/api');

// Timeout patterns to search for
const TIMEOUT_PATTERNS = [
  /const\s+timeoutPromise\s*=\s*new\s+Promise\(/,
  /Promise\.race\(\[.*?,\s*timeoutPromise\s*\]\)/,
];

// New timeout utility import
const TIMEOUT_IMPORT = "import { withTimeout, TIMEOUTS } from '../../../server/utils/timeout';";

// Function to update a single file
function updateFile(filePath: string) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = false;

  // Check if the file needs updating
  const needsUpdate = TIMEOUT_PATTERNS.some(pattern => pattern.test(content));
  
  if (!needsUpdate) return false;

  console.log(`Updating ${filePath}...`);

  // Add import if not present
  if (!content.includes('from \'../../../server/utils/timeout\'')) {
    const lastImportIndex = content.lastIndexOf('import');
    const insertIndex = lastImportIndex === -1 ? 0 : content.indexOf('\n', lastImportIndex) + 1;
    content = content.slice(0, insertIndex) + TIMEOUT_IMPORT + '\n' + content.slice(insertIndex);
    updated = true;
  }

  // Replace timeout patterns
  content = content.replace(
    /const\s+timeoutPromise\s*=\s*new\s+Promise\(\s*\(_,\s*reject\)\s*=>\s*setTimeout\(\s*\(\s*\)\s*=>\s*reject\([^)]+\)\s*,\s*(\d+)\s*\)\s*\)\s*;?/g,
    (match, timeoutMs) => {
      updated = true;
      return `// Timeout after ${timeoutMs}ms`;
    }
  );

  // Replace Promise.race usage
  content = content.replace(
    /const\s+([a-zA-Z0-9_]+)\s*=\s*await\s+Promise\.race\(\s*\[\s*([^,]+)\s*,\s*timeoutPromise\s*\]\s*\)/g,
    (match, varName, promiseVar) => {
      updated = true;
      return `const ${varName} = await withTimeout(${promiseVar}, TIMEOUTS.MEDIUM, 'Database operation timed out')`;
    }
  );

  if (updated) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }

  return false;
}

// Main function to process all API files
function main() {
  console.log('Updating API timeouts...');
  
  let updatedCount = 0;
  
  // Recursively process all TypeScript files in the API directory
  function processDirectory(dir: string) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        processDirectory(fullPath);
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        if (updateFile(fullPath)) {
          updatedCount++;
        }
      }
    }
  }
  
  processDirectory(API_DIR);
  
  console.log(`\nUpdate complete. ${updatedCount} files were updated.`);
}

// Run the script
main();
