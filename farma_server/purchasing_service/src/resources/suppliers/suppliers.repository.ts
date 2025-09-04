// supplier.repository.ts
import knex from "../../database/knex";
import { Supplier } from "./suppliers.interface";

export class SupplierRepository {
  async createSupplier(data: Partial<Supplier>) {
    const [supplier] = await knex("suppliers").insert(data).returning("*");
    return supplier;
  }

  async getSuppliers(filter: Partial<Supplier> = {}) {
    return knex<Supplier>("suppliers").where(filter).select("*");
  }

  async getSupplierById(id: string) {
    return knex<Supplier>("suppliers").where({ id }).first();
  }

  async updateSupplier(id: string, data: Partial<Supplier>) {
    const [supplier] = await knex("suppliers")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return supplier;
  }

  async deleteSupplier(id: string) {
    return knex("suppliers").where({ id }).del();
  }
}
