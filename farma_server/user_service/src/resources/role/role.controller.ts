// role.controller.ts
import { Request, Response } from "express";
import { RoleService } from "./role.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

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
    const roles = await this.roleService.getRoles();
    return ResponseHandler.ok(roles, res);
  }

  async findById(req: Request, res: Response) {
    const role = await this.roleService.getRoleById(req.params.id);
    if (!role) return ResponseHandler.notFound(null, res, "Role not found");
    return ResponseHandler.ok(role, res);
  }

  async update(req: Request, res: Response) {
    const role = await this.roleService.updateRole(req.params.id, req.body);
    return ResponseHandler.ok(role, res);
  }

  async delete(req: Request, res: Response) {
    await this.roleService.deleteRole(req.params.id);
    return ResponseHandler.ok({}, res, "Role deleted");
  }

  async assignPermission(req: Request, res: Response) {
    const { roleId, permissionId } = req.body;
    await this.roleService.assignPermission(roleId, permissionId);
    return ResponseHandler.ok({}, res, "Permission assigned to role");
  }
}
