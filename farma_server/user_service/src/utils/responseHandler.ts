import { Response } from 'express';

type ResponseValues = any;
type ResponseMessage = string;

function send(
  res: Response,
  status: number,
  values: ResponseValues,
  message: ResponseMessage
) {
  return res.status(status).json({
    code: status,
    message,
    result: values,
  });
}

export const responseHandler = {
  ok: (values: ResponseValues, res: Response, message = 'Request was successfully processed and returned') =>
    send(res, 200, values, message),

  created: (values: ResponseValues, res: Response, message = 'Resource created successfully') =>
    send(res, 201, values, message),

  bad: (values: ResponseValues, res: Response, message = 'Missing or invalid parameter(s)') =>
    send(res, 400, values, message),

  unauthorized: (values: ResponseValues, res: Response, message = 'Unauthorized') =>
    send(res, 401, values, message),

  accessDenied: (values: ResponseValues, res: Response, message = 'Access Forbidden') =>
    send(res, 403, values, message),

  notFound: (values: ResponseValues, res: Response, message = 'Ops... Not Found') =>
    send(res, 404, values, message),

  timeout: (values: ResponseValues, res: Response, message = 'Ops... Request Timeout') =>
    send(res, 408, values, message),

  duplicated: (values: ResponseValues, res: Response, message = 'Ops... Duplicated data') =>
    send(res, 409, values, message),

  entityLarge: (values: ResponseValues, res: Response, message = 'Request Entity Too Large') =>
    send(res, 413, values, message),

  error: (values: ResponseValues, res: Response, message = 'Ops... Internal server error, please contact support') =>
    send(res, 500, values, message),

  errorCognito: (values: ResponseValues, res: Response, message = 'Ops... Cognito error occurred') =>
    send(res, 422, values, message),

  custom: (values: ResponseValues, res: Response, status: number, message: ResponseMessage) => 
    send(res, status, values, message),
};
