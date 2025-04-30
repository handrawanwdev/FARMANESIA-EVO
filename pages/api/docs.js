import { swaggerSpec, swaggerUi } from '../../api-docs/swagger';

export default function handler(req, res) {
  if (req.method === 'GET') {
    // Handle requests for the Swagger UI
    if (req.url === '/api/docs') {
      // Serve SwaggerUI
      return swaggerUi.setup(swaggerSpec)(req, res);
    }
    
    // Handle requests for the Swagger JSON
    if (req.url === '/api/docs/swagger.json') {
      res.setHeader('Content-Type', 'application/json');
      res.status(200).json(swaggerSpec);
      return;
    }
  }
  
  // Method not allowed for other request types
  res.setHeader('Allow', 'GET');
  res.status(405).end(`Method ${req.method} Not Allowed`);
}

export const config = {
  api: {
    bodyParser: false,
  },
};
