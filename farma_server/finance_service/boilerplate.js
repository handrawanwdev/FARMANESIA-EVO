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
    content: `
import { Request, Response } from "express";
import { ${CapitalizedName}Service } from './${moduleName}.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ${CapitalizedName}Controller {
  private service = new ${CapitalizedName}Service();

  constructor() {}

  // Define controller methods here
}
`,
  },
  {
    name: `${moduleName}.repository.ts`,
    content: `
import knex from "../../database/knex";
import { ${CapitalizedName} } from './${moduleName}.interface';

export class ${CapitalizedName}Repository {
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
    content: `
import { ${CapitalizedName}Repository } from './${moduleName}.repository';
import { ${CapitalizedName} } from './${moduleName}.interface';

export class ${CapitalizedName}Service {
  private repo = new ${CapitalizedName}Repository();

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
