import { NextFunction, Request, Response } from "express";

import { validate as uuidValidate } from "uuid";

import { responseHandler as ResponseHandler } from "../utils/responseHandler";

export const tenantMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.headers["x-tenant-id"] as string;
    if (!tenantId) return ResponseHandler.bad(null, res, "Missing x-tenant-id header");
    if (!uuidValidate(tenantId)) return ResponseHandler.bad(null, res, "Invalid x-tenant-id header");
    next();
};