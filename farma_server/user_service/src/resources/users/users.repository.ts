import mysql from "../../database/knex";

import { parsePageToOffset } from "../../utils/pagination";

export class UserRepository {
  constructor() {}

  async findAll(page: number, limit: number): Promise<any> {
    const offset = parsePageToOffset({ page, limit });

    // Implement the logic to find all users
    let query = mysql
      .select([
        "id",
        "username",
        "created_at",
        "updated_at",
      ])
      .from("m_users");

    const queryCount = mysql()
      .count("id as total")
      .from(mysql.raw(`(${query.toQuery()}) x`))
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
    const user = await mysql
      .select([
        "id",
        "username",
        mysql.raw("DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at"),
        mysql.raw("DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updated_at"),
        mysql.raw(
          "json_build_object(ARRAY[json_build_object('id', id, 'username', username)]) as user"
        ),
      ])
      .from("m_users")
      .where("id", id)
      .first();

    return user;
  }
}
