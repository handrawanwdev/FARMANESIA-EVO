// role.controller.ts
import { Request, Response } from "express";
import { RoleService } from "./role.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import {
  validate as uuidValidate
} from "uuid";
import e from "cors";

export class RoleController {
  private roleService: RoleService;

  constructor() {
    this.roleService = new RoleService();
  }

  async create(req: Request, res: Response) {
    try {
      const role = await this.roleService.createRole(req.body);

      return ResponseHandler.ok(role, res, "Role berhasil dibuat", {
        description: "Role berhasil dibuat",
        schema: {
          code: 200,
          message: "Role berhasil dibuat",
          result: { id: 1, name: "Admin" },
        },
      });
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const roles = await this.roleService.getRoles(
        Number(page) || 1,
        Number(limit) || 10
      );
      return ResponseHandler.ok(roles, res);
    } catch (error) {
      console.log(error);
      return ResponseHandler.error(error, res);
    }
  }

  async findById(req: Request, res: Response) {
    if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID");
    const role = await this.roleService.getRoleById(req.params.id);
    if (!role) return ResponseHandler.notFound(null, res, "Role not found");
    return ResponseHandler.ok(role, res);
  }

  async update(req: Request, res: Response) {
    if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID");
    const role = await this.roleService.updateRole(req.params.id, req.body);
    return ResponseHandler.ok(role, res);
  }

  async delete(req: Request, res: Response) {
    if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID");
    await this.roleService.deleteRole(req.params.id);
    return ResponseHandler.ok({}, res, "Role deleted");
  }

  async assignPermission(req: Request, res: Response) {
    const { roleId, permissionId } = req.body;
    if (!uuidValidate(roleId) || !uuidValidate(permissionId)) return ResponseHandler.bad(null, res, "Invalid UUID");
    await this.roleService.assignPermission(roleId, permissionId);
    return ResponseHandler.ok({}, res, "Permission assigned to role");
  }

  async getRoleWithPermissions(req: Request, res: Response) {
    try {
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID");
      const roleWithPermissions = await this.roleService.getRoleWithPermissions(req.params.id);
      if (!roleWithPermissions) return ResponseHandler.notFound(null, res, "Role not found");
      return ResponseHandler.ok(roleWithPermissions, res);
    } catch (error: any) {
      console.log(error);
      return ResponseHandler.error(error, res, error.message || "Failed get role with permissions");
    }
  }

  async getPermissionsByRoleId(req: Request, res: Response) {
    try {
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID");
      const permissions = await this.roleService.getPermissionsByRoleId(req.params.id);
      return ResponseHandler.ok(permissions, res);
    } catch (error: any) {
      console.log(error);
      return ResponseHandler.error(error, res, error.message || "Failed get permissions by role ID");
    }
  }
}
