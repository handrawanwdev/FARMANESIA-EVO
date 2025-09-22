import knex from "../../database/knex";

import { parsePageToOffset } from "../../utils/pagination";

export class UserRepository {
  constructor() {}

  async findAll(page: number, limit: number): Promise<any> {
    const offset = parsePageToOffset({ page, limit });

    // Implement the logic to find all users
    let query = knex
      .select(["id", "username", "created_at", "updated_at"])
      .from("users");

    const queryCount = knex()
      .count("id as total")
      .from(knex.raw(`(${query.toQuery()}) x`))
      .first();

    const [datas, count] = await Promise.all([
      await query.limit(limit).offset(offset),
      await queryCount,
    ]);

    // Example of a query to fetch all users

    // pagination response
    return {
      data: datas,
      total: count?.total,
      page: page,
      limit: limit,
    };
  }

  // Define controller methods here
  async findById(id: number): Promise<any> {
    // Implement the logic to find a user by ID
    const user = await knex
      .select([
        "id",
        "username",
        knex.raw("DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at"),
        knex.raw("DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updated_at"),
        knex.raw(
          "json_build_object(ARRAY[json_build_object('id', id, 'username', username)]) as user"
        ),
      ])
      .from("users")
      .where("id", id)
      .first();

    return user;
  }

  async findByUsers(search: string, limit?: number): Promise<any> {
    const query = knex
      .select([
        "users.id", "users.name", "users.email", 
        knex.raw("COALESCE(json_agg(DISTINCT roles) FILTER (WHERE roles.id IS NOT NULL), '[]') AS roles"),
        "users.created_at", "users.updated_at"
      ])
      .from("users");

    query.leftJoin("user_roles", "users.id", "user_roles.user_id");
    query.leftJoin("roles", "user_roles.role_id", "roles.id");

    if (search) {
      query.where(function () {
        this.where("users.name", "ilike", `%${search}%`).orWhere(
          "users.email",
          "ilike",
          `%${search}%`
        );
      });
    }

    query.groupBy("users.id");

    if (limit) {
      query.limit(limit);
    }

    return query;
  }
}
