import { Request, Response, NextFunction } from "express";

export function parseJSONFields(fields: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    fields.forEach((field) => {
      if (req.body[field]) {
        try {
          req.body[field] = JSON.parse(req.body[field]);
        } catch (e) {
          return res.status(400).json({ error: `${field} must be valid JSON` });
        }
      }
    });
    next();
  };
}