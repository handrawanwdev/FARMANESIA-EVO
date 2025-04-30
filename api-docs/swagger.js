const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Swagger definition
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FARMANESIA-EVO API Documentation',
      version: '1.0.0',
      description: 'API Documentation for FARMANESIA-EVO Finance and Integration Modules',
      contact: {
        name: 'FARMANESIA Development Team',
        email: 'dev@farmanesia.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server',
      },
      {
        url: 'https://farmanesia-evo.com/api',
        description: 'Production server',
      },
    ],
    tags: [
      {
        name: 'Currency',
        description: 'Currency management API endpoints',
      },
      {
        name: 'Payment Methods',
        description: 'Payment methods API endpoints',
      },
      {
        name: 'Tax',
        description: 'Tax management API endpoints',
      },
      {
        name: 'Integration',
        description: 'Integration settings API endpoints',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    './api-docs/routes/*.js', 
    './api-docs/models/*.js', 
    './api-docs/schemas/*.js',
    './pages/api/**/*.js',
    './pages/api/**/*.ts',
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = { swaggerSpec, swaggerUi };
