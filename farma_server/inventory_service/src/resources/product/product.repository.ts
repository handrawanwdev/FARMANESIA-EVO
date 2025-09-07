// product.repository.ts
import { Knex } from "knex";
import knex from "../../database/knex";
import { Product } from "./product.interface";
import {
  validate as uuidValidate,
} from "uuid";

export class ProductRepository {
  private table = "products";

  public knex = knex;

  async create(data: Partial<Product>): Promise<Product> {
    try {
      const [product] = await knex<Product>("products")
        .insert(data)
        .returning("*");
      return data as Product;
    } catch (error) {
      throw new Error("Failed to create product");
    }
  }

  async createTransaction(
    trx: Knex.Transaction,
    data: Partial<Product>
  ): Promise<Product> {
    const [product] = await trx<Product>(this.table)
      .insert(data)
      .returning("*");
    await trx("product_stocks").insert({
      product_id: product.id,
      tenant_id: product.tenant_id,
      quantity: 0,
      reserved_quantity: 0,
      available_quantity: 0,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    return product;
  }

  async createTxMany(
    trx: Knex.Transaction,
    data: Partial<Product>[]
  ): Promise<Product[]> {
    const products = await trx<Product>(this.table)
      .insert(data)
      .returning("*");
    return products;
  }

  async findAll(
    tenantId?: string,
    page: number = 1,
    limit: number = 10,
    query?: any
  ): Promise<{ data: Product[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;

    let baseQuery = knex.select([
      "products.id",
      "products.name",
      "products.description",
      "products.sku",
      "products.barcode",
      "products.unit",
      "products.brand",
      "products.buffer_stock",
      "products.min_stock",
      "products.max_stock",
      "product_categories.id as category_id",
      "product_categories.name as category_name",
      "product_stocks.quantity",
      "product_stocks.reserved_stock",
      "product_stocks.available_stock",
      "suppliers.id as supplier_id",
      "suppliers.name as supplier_name",
      "manufacturers.id as manufacturer_id",
      "manufacturers.name as manufacturer_name",
    ]).from(this.table);

    baseQuery.innerJoin("suppliers", "products.supplier_id", "suppliers.id");
    baseQuery.innerJoin("manufacturers", "products.manufacturer_id", "manufacturers.id");
    baseQuery.innerJoin("product_categories", "products.category_id", "product_categories.id");
    baseQuery.innerJoin("product_stocks", "products.id", "product_stocks.product_id");

    baseQuery.orderBy("products.created_at", "desc");
    baseQuery.whereNull("deleted_at");
    
    if (tenantId) baseQuery = baseQuery.andWhere("products.tenant_id", tenantId);
    if (query?.categoryId && uuidValidate(query.categoryId)) {
      baseQuery = baseQuery.andWhere("products.category_id", query.categoryId);
    }
    if (query?.search) {
      baseQuery = baseQuery.andWhere(function () {
        this.where("products.name", "ilike", `%${query.search}%`)
          .orWhere("products.sku", "ilike", `%${query.search}%`)
          .orWhere("products.barcode", "ilike", `%${query.search}%`)
          .orWhere("products.brand", "ilike", `%${query.search}%`)
          .orWhere("suppliers.name", "ilike", `%${query.search}%`)
          .orWhere("manufacturers.name", "ilike", `%${query.search}%`);
      });
    }

    if (query?.supplierId && uuidValidate(query.supplierId)) {
      baseQuery = baseQuery.andWhere("products.supplier_id", query.supplierId);
    }

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${baseQuery.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? baseQuery.limit(limit).offset(offset) : baseQuery,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async findById(id: string): Promise<Product | undefined> {
    return knex<Product>(this.table)
      .where({ id })
      .whereNull("deleted_at")
      .first();
  }

  async update(
    id: string,
    data: Partial<Product>
  ): Promise<Product | undefined> {
    const [product] = await knex<Product>(this.table)
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return product;
  }

  async updateTransaction(
    trx: Knex.Transaction,
    id: string,
    data: Partial<Product>
  ): Promise<Product | undefined> {
    const [product] = await trx<Product>(this.table)
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return product;
  }

  async softDelete(id: string): Promise<number> {
    return knex<Product>(this.table)
      .where({ id })
      .update({ deleted_at: knex.fn.now() });
  }
}
