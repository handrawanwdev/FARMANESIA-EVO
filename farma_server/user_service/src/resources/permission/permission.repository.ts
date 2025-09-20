
import knex from "../../database/knex";
import { Permission } from './permission.interface';

export class PermissionRepository {
  constructor() {}

  // Define controller methods here
  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Permission[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = knex<Permission>('permissions').select('*');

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

  async findById(id: string): Promise<Permission | null> {
    const permission = await knex<Permission>('permissions').where({ id }).first();
    return permission || null;
  }

  async getPermissionsGroup() {
    const permissions = await knex.select([
      "group",
      knex.raw("json_agg(json_build_object('id', id, 'name', name, 'description', description)) as permissions")
    ]).from('permissions').groupBy("group");
    return permissions;
  }

  async create(permission: Partial<Permission>): Promise<Permission> {
    const [newPermission] = await knex<Permission>('permissions').insert(permission).returning('*');
    return newPermission;
  }

  async update(id: string, updates: Partial<Permission>): Promise<Permission | null> {
    const [updatedPermission] = await knex<Permission>('permissions').where({ id }).update(updates).returning('*');
    return updatedPermission || null;
  }

  async delete(id: string): Promise<boolean> {
    const rowsAffected = await knex<Permission>('permissions').where({ id }).del();
    return rowsAffected > 0;
  }
}
