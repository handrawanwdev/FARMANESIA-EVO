// voucher_promotion.repository.ts
import knex from "../../database/knex";
import { IVoucher } from "./voucher.interface";

export class VoucherRepository {
  private knex = knex;

  async create(voucher: IVoucher) {
    const [row] = await this.knex("vouchers").insert(voucher).returning("*");
    return row;
  }

  async findAll() {
    return this.knex("vouchers").select("*");
  }

  async findById(id: string) {
    return this.knex("vouchers").where({ id }).first();
  }

  async update(id: string, data: Partial<IVoucher>) {
    const [row] = await this.knex("vouchers")
      .where({ id })
      .update({ ...data, updated_at: this.knex.fn.now() })
      .returning("*");
    return row;
  }

  async delete(id: string) {
    return this.knex("vouchers").where({ id }).del();
  }
}
