
import { Request, Response } from "express";
import { PermissionService } from './permission.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PermissionController {
  private service = new PermissionService();

  constructor() {}

  // Define controller methods here
  async getAllPermissions(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await this.service.getAllPermissions(page, limit);
      ResponseHandler.ok(result, res, "Permissions retrieved successfully");   
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }

  async getPermissionById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const permission = await this.service.getPermissionById(id);
      if (permission) {
        ResponseHandler.ok(permission, res, "Permission retrieved successfully");
      } else {
        ResponseHandler.notFound(null, res, "Permission not found");
      }
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }

  async getPermissionsGrouped(req: Request, res: Response) {
    try {
      const groupedPermissions = await this.service.getPermissionsGrouped();
      ResponseHandler.ok(groupedPermissions, res, "Grouped permissions retrieved successfully");
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }

  async createPermission(req: Request, res: Response) {
    try {
      const permissionData = req.body;
      const newPermission = await this.service.createPermission(permissionData);
      ResponseHandler.created(newPermission, res, "Permission created successfully");
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }

  async updatePermission(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updatedPermission = await this.service.updatePermission(id, updates);
      if (updatedPermission) {
        ResponseHandler.ok(updatedPermission, res, "Permission updated successfully");
      } else {
        ResponseHandler.notFound(null, res, "Permission not found");
      }
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }

  async deletePermission(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await this.service.deletePermission(id);
      if (success) {
        ResponseHandler.ok(null, res, "Permission deleted successfully");
      } else {
        ResponseHandler.notFound(null, res, "Permission not found");
      }
    } catch (error) {
      console.log("error", error);
      ResponseHandler.error(error, res);
    }
  }
}
