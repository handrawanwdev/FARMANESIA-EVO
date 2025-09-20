// role.repository.ts
import knex from "../../database/knex";
import { Role, Permission } from "./role.interface";

export class RoleRepository {
  async createRole(data: Partial<Role>) {
    const [role] = await knex("roles").insert(data).returning("*");
    return role;
  }

   async findAll(page: number = 1, limit: number = 10): Promise<{ data: Role[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = knex('roles').select([
      'roles.*',
      knex.raw('COUNT(role_permissions.permission_id) AS permission_count'),
      knex.raw('COUNT(user_roles.user_id) AS user_count'),
    ])
    .leftJoin('role_permissions', 'roles.id', 'role_permissions.role_id')
    .leftJoin('user_roles', 'roles.id', 'user_roles.role_id')
    .groupBy('roles.id');

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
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
    return knex.select([
      "permissions.group",
      knex.raw("json_agg(permissions.*) AS permissions")
    ]).from("permissions")
      .join("role_permissions", "permissions.id", "role_permissions.permission_id")
      .where("role_permissions.role_id", roleId).groupBy("permissions.group");
  }

  async getRoleWithPermissions(id: string) {
    const query = knex
      .select([
        "roles.*",
        knex.raw("COALESCE(json_agg(json_build_object('id', permissions.id, 'name', CONCAT(permissions.name, ' | ', permissions.group), 'description', permissions.description)) FILTER (WHERE permissions.id IS NOT NULL), '[]') AS permissions")
      ]).from("roles")

    query.leftJoin("role_permissions", "roles.id", "role_permissions.role_id")
    query.leftJoin("permissions", "role_permissions.permission_id", "permissions.id")
    query.where("roles.id", id)
    query.groupBy("roles.id")

    const roleWithPermissions = await query.first()

    return roleWithPermissions
  }
}
