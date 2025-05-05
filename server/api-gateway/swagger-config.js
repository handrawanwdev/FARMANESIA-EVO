/**
 * Swagger UI configuration for API Gateway
 * Farmanesia-EVO
 */

const swaggerUi = require('swagger-ui-express');
const path = require('path');
const fs = require('fs');

/**
 * Setup Swagger UI for multiple services
 * @param {Express.Application} app - Express app
 */
function setupSwaggerUI(app) {
  const services = [
    {
      name: 'customers',
      path: '/api-docs/customers',
      title: 'Customers Service API'
    },
    {
      name: 'schedules',
      path: '/api-docs/schedules',
      title: 'Schedules Service API'
    }
  ];
  
  services.forEach(service => {
    try {
      const swaggerJsonPath = path.join(__dirname, '..', 'services', service.name, 'swagger.json');
      
      if (fs.existsSync(swaggerJsonPath)) {
        const swaggerDocument = require(swaggerJsonPath);
        
        // Update swagger doc with service name
        swaggerDocument.info.title = service.title;
        
        // Customize Swagger UI
        const swaggerOptions = {
          customCss: `
            .topbar { 
              background: linear-gradient(to right, #dc2626, #ea580c) !important;
            }
            .swagger-ui .opblock-tag, .swagger-ui .opblock .opblock-summary-operation-id, 
            .swagger-ui .opblock .opblock-summary-path, .swagger-ui .opblock .opblock-summary-path__deprecated {
              color: #dc2626 !important;
            }
            .swagger-ui .opblock.opblock-get {
              border-color: #dc2626;
              background: rgba(220, 38, 38, 0.05);
            }
            .swagger-ui .opblock.opblock-post {
              border-color: #ea580c;
              background: rgba(234, 88, 12, 0.05);
            }
            .swagger-ui .btn.execute {
              background-color: #dc2626;
              border-color: #dc2626;
            }
            .swagger-ui .btn.execute:hover {
              background-color: #ef4444;
            }
          `,
          customSiteTitle: `Farmanesia-EVO ${service.title}`,
          customfavIcon: '/favicon.ico'
        };
        
        app.use(service.path, swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
        console.log(`Swagger UI for ${service.name} service setup at ${service.path}`);
      } else {
        console.log(`Swagger JSON not found for ${service.name} service`);
      }
    } catch (error) {
      console.error(`Error setting up Swagger UI for ${service.name} service:`, error);
    }
  });
}

module.exports = setupSwaggerUI;
