import { Request, Response, NextFunction } from 'express';
import { ObjectSchema } from 'joi';
import { responseHandler } from '../utils/responseHandler';

import {
   validate as validateUUID
} from "uuid";

function handleValidation(
  schema: ObjectSchema,
  field: any,
  res: Response
): boolean {
  const { error } = schema.validate(field);
  if (error) {
    const list_error = error.details;

    responseHandler.bad(
      { validate: true, error: list_error },
      res
    );
    return false;
  }
  return true;
}

export const validateRequest = {
  header: (schema: ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (handleValidation(schema, req.headers, res)) {
        next();
      }
    };
  },

  body: (schema: ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (handleValidation(schema, req.body, res)) {
        next();
      }
    };
  },

  query: (schema: ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (handleValidation(schema, req.query, res)) {
        next();
      }
    };
  },

  param: (schema: ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (handleValidation(schema, req.params, res)) {
        next();
      }
    };
  },

  uuidParam: (paramName: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
      const paramValue = req.params[paramName];
      if (!validateUUID(paramValue)) {
        responseHandler.bad(
          { validate: true, error: [`Invalid UUID format for parameter ${paramName}`] },
          res
        );
        return;
      }
      next();
    };
  }
  
};
