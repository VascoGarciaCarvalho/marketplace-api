import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sneaker Marketplace API',
      version: '1.0.0',
      description: 'Peer-to-peer sneaker marketplace REST API',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    servers: [{ url: '/api' }],
  },
  apis: [path.join(__dirname, '..', 'routes', '*.{ts,js}')],
};

export const swaggerSpec = swaggerJsdoc(options);
