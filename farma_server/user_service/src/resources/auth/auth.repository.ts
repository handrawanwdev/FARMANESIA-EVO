import knex from "../../database/knex";

export class AuthRepository {
  constructor() {}

  async getUserByUsername(username: string) {
    const user = await knex("m_users").where({ username }).first();
    return user;
  }

  // Define controller methods here
}
