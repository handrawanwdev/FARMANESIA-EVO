import knex from "../../database/knex";

export class AuthRepository {
  constructor() {}

  async getUserByEmail(email: string) {
    const user = await knex("users").where({ email }).first();
    return user;
  }

  // Define controller methods here
}
