const fs = require("fs");
const path = require("path");

const [, , command, moduleName] = process.argv;

if (command !== "make:module" || !moduleName) {
  console.error("Usage: node boilerplate.js make:module <moduleName>");
  process.exit(1);
}

const modulesDir = path.join(__dirname, "src", "resources");
const moduleDir = path.join(modulesDir, moduleName);

// Capitalize for class names
const CapitalizedName =
  moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

// Make sure modules/ exists
if (!fs.existsSync(modulesDir)) {
  fs.mkdirSync(modulesDir);
}

// Create module folder
if (!fs.existsSync(moduleDir)) {
  fs.mkdirSync(moduleDir);
} else {
  console.error(`Module '${moduleName}' already exists.`);
  process.exit(1);
}

// Template files
const files = [
  {
    name: `${moduleName}.controller.ts`,
    content: `export class ${CapitalizedName}Controller {
  constructor() {}

  // Define controller methods here
}
`,
  },
  {
    name: `${moduleName}.repository.ts`,
    content: `export class ${CapitalizedName}Repository {
  constructor() {}

  // Define controller methods here
}
`,
  },
  {
    name: `${moduleName}.schema.ts`,
    content: `import Joi from 'joi';

export const initSchema = Joi.object({
  data: Joi.string().required()
});
`,
  },
  {
    name: `${moduleName}.service.ts`,
    content: `export class ${CapitalizedName}Service {
  constructor() {}

  // Define service methods here
}
`,
  },
  {
    name: `${moduleName}.routes.ts`,
    content: `import { Router } from 'express';
import { ${CapitalizedName}Controller } from './${moduleName}.controller';

const router = Router();
const controller = new ${CapitalizedName}Controller();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
`,
  },
  {
    name: `${moduleName}.interface.ts`,
    content: `export interface ${CapitalizedName} {
  // Define interface properties here
}
`,
  },
];

// Generate files
files.forEach((file) => {
  const filePath = path.join(moduleDir, file.name);
  fs.writeFileSync(filePath, file.content);
  console.log(`✅ Created: ${filePath}`);
});
