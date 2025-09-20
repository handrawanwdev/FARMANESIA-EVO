import { Request, Response } from "express";
import { BusinessInfoService } from "./bussinessInfo.service";

import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class BusinessInfoController {
  private service = new BusinessInfoService();

  create = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;

      const result = await this.service.create({ ...req.body, tenant_id: tenantId });
      ResponseHandler.ok(result, res, "Business info created successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Failed to create business info");
    }
  };

  findAll = async (req: Request, res: Response) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await this.service.findAll(page, limit);
      ResponseHandler.ok(result, res, "Business info retrieved successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Failed to retrieve business info");
    }
  };

  findById = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;

      const result = await this.service.findById(tenantId);
      if (!result) return ResponseHandler.error(null, res, "Not Found");
      ResponseHandler.ok(result, res, "Business info retrieved successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Failed to retrieve business info");
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;

      const result = await this.service.update(tenantId, req.body);
      ResponseHandler.ok(result, res, "Business info updated successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Failed to update business info");
    }
  };
  
}
