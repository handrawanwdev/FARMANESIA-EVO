// role.service.ts
import { RoleRepository } from "./role.repository";
import { Role } from "./role.interface";

export class RoleService {
  private roleRepo: RoleRepository;

  constructor() {
    this.roleRepo = new RoleRepository();
  }

  async createRole(data: Partial<Role>) {
    return this.roleRepo.createRole(data);
  }

  async getRoles(page?: number, limit?: number) {
    return this.roleRepo.findAll(page, limit);
  }

  async getRoleById(id: string) {
    return this.roleRepo.getRoleById(id);
  }

  async updateRole(id: string, data: Partial<Role>) {
    return this.roleRepo.updateRole(id, data);
  }

  async deleteRole(id: string) {
    return this.roleRepo.deleteRole(id);
  }

  async assignPermission(roleId: string, permissionId: string) {
    return this.roleRepo.assignPermission(roleId, permissionId);
  }

  async getRoleWithPermissions(id: string) {
    return this.roleRepo.getRoleWithPermissions(id);
  }

  async getPermissionsByRoleId(roleId: string) {
    return this.roleRepo.getPermissionsByRoleId(roleId);
  }
}
