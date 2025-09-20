// role.repository.ts
import knex from "../../database/knex";
import { Role, Permission } from "./role.interface";

export class RoleRepository {
  async createRole(data: Partial<Role>) {
    const [role] = await knex("roles").insert(data).returning("*");
    return role;
  }

  async getRoles() {
    return knex<Role>("roles").select("*");
  }

  async getRoleById(id: string) {
    return knex<Role>("roles").where({ id }).first();
  }

  async updateRole(id: string, data: Partial<Role>) {
    const [role] = await knex("roles")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return role;
  }

  async deleteRole(id: string) {
    return knex("roles").where({ id }).del();
  }

  async assignPermission(roleId: string, permissionId: string) {
    return knex("role_permissions").insert({ roleId, permissionId });
  }

  async getPermissionsByRoleId(roleId: string) {
    return knex<Permission>("permissions")
      .join("role_permissions", "permissions.id", "role_permissions.permissionId")
      .where("role_permissions.roleId", roleId)
      .select("permissions.*");
  }

  async getRoleWithPermissions(id: string) {
    const query = knex
      .select([
        "roles.*",
        knex.raw("COALESCE(json_agg(permissions.*) FILTER (WHERE permissions.id IS NOT NULL), '[]') AS permissions")
      ]).from("roles")

    query.leftJoin("role_permissions", "roles.id", "role_permissions.roleId")
    query.leftJoin("permissions", "role_permissions.permissionId", "permissions.id")
    query.where("roles.id", id)
    query.groupBy("roles.id")

    const roleWithPermissions = await query.first()

    return roleWithPermissions
  }
}
