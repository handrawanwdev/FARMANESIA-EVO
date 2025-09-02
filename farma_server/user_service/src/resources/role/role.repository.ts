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
}
