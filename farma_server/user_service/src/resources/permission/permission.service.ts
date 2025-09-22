
import { PermissionRepository } from './permission.repository';
import { Permission } from './permission.interface';

export class PermissionService {
  private repo = new PermissionRepository();

  constructor() {}

  // Define service methods here
  async getAllPermissions(page: number = 1, limit: number = 10) {
    return this.repo.findAll(page, limit);
  }

  async getPermissionById(id: string): Promise<Permission | null> {
    return this.repo.findById(id);
  }

  async getPermissionsGrouped() {
    return this.repo.getPermissionsGroup();
  }

  async createPermission(permission: Partial<Permission>): Promise<Permission> {
    return this.repo.create(permission);
  }

  async updatePermission(id: string, updates: Partial<Permission>): Promise<Permission | null> {
    return this.repo.update(id, updates);
  }

  async deletePermission(id: string): Promise<boolean> {
    return this.repo.delete(id);
  }
}
