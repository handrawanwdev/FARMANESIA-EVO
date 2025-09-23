// voucher_promotion.repository.ts
import knex from "../../database/knex";
import { IVoucher } from "./voucher.interface";

export class VoucherRepository {
  private knex = knex;

  async create(voucher: IVoucher) {
    let checkCode = await this.knex("vouchers").where({ code: voucher.code }).first();
    if (checkCode) {
      throw new Error("Voucher code already exists");
    }
    const [row] = await this.knex("vouchers").insert(voucher).returning("*");
    return row;
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: IVoucher[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = knex('vouchers').select([
      '*',
    ]);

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
