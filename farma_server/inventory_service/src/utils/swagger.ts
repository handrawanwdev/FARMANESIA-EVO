// Usage: npx ts-node src/utils/swagger.ts
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: 'API Documentation',
    description: 'Farma Server User Service API documentation',
  },
  host: 'localhost:3000',
  schemes: ['http'],
};

const outputFile = '../swagger-output.json';
const endpointsFiles = ['../index.ts']; 

swaggerAutogen()(outputFile, endpointsFiles, doc);
