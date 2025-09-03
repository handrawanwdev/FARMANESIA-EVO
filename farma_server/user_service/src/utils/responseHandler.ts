import { Response } from 'express';

type ResponseValues = any;
type ResponseMessage = string;
type SwaggerSchema = { description: string; schema: any };

// Fungsi dasar untuk mengirim response + Swagger optional
function send(
  res: Response,
  status: number,
  values: ResponseValues,
  message: ResponseMessage,
  swaggerSchema?: SwaggerSchema
) {
  // Sisipkan komentar untuk swagger-autogen kalau ada schema
  if (swaggerSchema) {
    /* #swagger.responses[status] = swaggerSchema */
  }

  res.setHeader('Content-Type', 'application/json');
  return res.status(status).json({
    code: status,
    message,
    result: values,
  });
}

export const responseHandler = {
  ok: (values: ResponseValues, res: Response, message = 'Request was successfully processed and returned', swaggerSchema?: SwaggerSchema) =>
    send(res, 200, values, message, swaggerSchema),

  created: (values: ResponseValues, res: Response, message = 'Resource created successfully', swaggerSchema?: SwaggerSchema) =>
    send(res, 201, values, message, swaggerSchema),

  bad: (values: ResponseValues, res: Response, message = 'Missing or invalid parameter(s)', swaggerSchema?: SwaggerSchema) =>
    send(res, 400, values, message, swaggerSchema),

  unauthorized: (values: ResponseValues, res: Response, message = 'Unauthorized', swaggerSchema?: SwaggerSchema) =>
    send(res, 401, values, message, swaggerSchema),

  accessDenied: (values: ResponseValues, res: Response, message = 'Access Forbidden', swaggerSchema?: SwaggerSchema) =>
    send(res, 403, values, message, swaggerSchema),

  notFound: (values: ResponseValues, res: Response, message = 'Ops... Not Found', swaggerSchema?: SwaggerSchema) =>
    send(res, 404, values, message, swaggerSchema),

  timeout: (values: ResponseValues, res: Response, message = 'Ops... Request Timeout', swaggerSchema?: SwaggerSchema) =>
    send(res, 408, values, message, swaggerSchema),

  duplicated: (values: ResponseValues, res: Response, message = 'Ops... Duplicated data', swaggerSchema?: SwaggerSchema) =>
    send(res, 409, values, message, swaggerSchema),

  entityLarge: (values: ResponseValues, res: Response, message = 'Request Entity Too Large', swaggerSchema?: SwaggerSchema) =>
    send(res, 413, values, message, swaggerSchema),

  error: (values: ResponseValues, res: Response, message = 'Ops... Internal server error, please contact support', swaggerSchema?: SwaggerSchema) =>
    send(res, 500, values, message, swaggerSchema),

  errorCognito: (values: ResponseValues, res: Response, message = 'Ops... Cognito error occurred', swaggerSchema?: SwaggerSchema) =>
    send(res, 422, values, message, swaggerSchema),

  custom: (values: ResponseValues, res: Response, status: number, message: ResponseMessage, swaggerSchema?: SwaggerSchema) =>
    send(res, status, values, message, swaggerSchema),
};
