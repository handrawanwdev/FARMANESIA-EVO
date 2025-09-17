// product.repository.ts
import { Knex } from "knex";
import knex from "../../database/knex";
import { Product } from "./product.interface";
import { validate as uuidValidate } from "uuid";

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
    return product;
  }

  async createTxMany(
    trx: Knex.Transaction,
    data: Partial<Product>[]
  ): Promise<Product[]> {
    const products = await trx<Product>(this.table).insert(data).returning("*");
    return products;
  }

  async findAll(
    tenantId?: string,
    page: number = 1,
    limit: number = 10,
    query?: any
  ): Promise<{ data: Product[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;

    let baseQuery = knex
      .select([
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
        "manufacture.id as manufacturer_id",
        "manufacture.name as manufacturer_name",
      ])
      .from(this.table);

    baseQuery.innerJoin("suppliers", "products.supplier_id", "suppliers.id");
    baseQuery.innerJoin(
      "manufacture",
      "products.manufacture_id",
      "manufacture.id"
    );
    baseQuery.innerJoin(
      "product_categories",
      "products.category_id",
      "product_categories.id"
    );
    baseQuery.innerJoin(
      "product_stocks",
      "products.id",
      "product_stocks.product_id"
    );

    baseQuery.orderBy("products.created_at", "desc");
    baseQuery.whereNull("deleted_at");

    if (tenantId)
      baseQuery = baseQuery.andWhere("products.tenant_id", tenantId);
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
          .orWhere("manufacture.name", "ilike", `%${query.search}%`);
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
    const query = knex.from("products as p")
    .select(
      "p.id",
      "p.name",
      "p.sku",
      "ps.total_stock",
      knex.raw("COALESCE(pb.unit_cost,0) as last_purchase_price"),
      knex.raw("pp.base_price as selling_price"),
      knex.raw("(pp.base_price - pb.unit_cost) as margin"),
      knex.raw("pp.discount_percent"),
      knex.raw("pp.final_price"),
      knex.raw("pb.expiry_date")
    )
    .join("product_stocks as ps", "ps.product_id", "p.id")
    .leftJoin(
      knex.raw(`
        LATERAL (
          SELECT pb2.unit_cost, pb2.expiry_date
          FROM product_batches pb2
          WHERE pb2.product_id = p.id
          ORDER BY pb2.created_at DESC
          LIMIT 1
        ) pb
      `),
      knex.raw("true")
    )
    .leftJoin("product_prices as pp", "pp.product_id", "p.id")
    .whereNull("p.deleted_at")
    .orderBy("ps.total_stock", "asc");

    return query.where("p.id", id).first();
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

  async getLowStockProducts(
    page: number = 1,
    limit: number = 10,
    tenantId?: string
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;

    // query utama
    let baseQuery = knex("products")
      .select([
        "products.id",
        "products.name",
        "products.sku",
        // "product_stocks.quantity",
        // "product_stocks.reserved_stock",
        "product_stocks.available_stock",
        "products.min_stock",
        "products.buffer_stock",
      ])
      .innerJoin("product_stocks", "products.id", "product_stocks.product_id")
      .whereNull("products.deleted_at")
      .andWhereRaw(
        "product_stocks.available_stock <= (products.min_stock + products.buffer_stock)"
      )
      .orderBy("product_stocks.available_stock", "asc");

    if (tenantId) {
      baseQuery = baseQuery.where("products.tenant_id", tenantId);
    }

    // query untuk total count
    const queryCount = knex
      .count<{ total: number }[]>("* as total")
      .from(baseQuery.clone().as("x"))
      .first();
    
    // eksekusi query & count secara paralel
    const [data, count] = await Promise.all([
      limit > 0
        ? baseQuery.clone().limit(limit).offset(offset)
        : baseQuery.clone(),
      queryCount,
    ]);

    return {
      data,
      total: Number(count?.total ?? 0),
      page,
      limit,
    };
  }

  async getDefectaProducts(page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;
    const baseQuery = knex("products as p")
    .select(
      "p.id",
      "p.name",
      "p.sku",
      "ps.total_stock",
      "pc.name as category_name",
      knex.raw("pb.expiry_date"),
      knex.raw("pb.expiry_date - CURRENT_DATE as age"),
      knex.raw(`
        CASE
          WHEN pb.expiry_date <= CURRENT_DATE THEN 'Kadaluarsa'
          WHEN pb.expiry_date <= CURRENT_DATE + interval '30 days' THEN 'Akan Kadaluarsa'
          WHEN ps.total_stock <= (p.min_stock + p.buffer_stock) THEN 'Stok Rendah'
        END as defecta_reason
      `)
    )
    .join("product_categories as pc", "pc.id", "p.category_id")
    .join("product_stocks as ps", "ps.product_id", "p.id")
    .leftJoin(
      knex.raw(`
        LATERAL (
          SELECT pb2.expiry_date
          FROM product_batches pb2
          WHERE pb2.product_id = p.id
          ORDER BY pb2.expiry_date ASC
          LIMIT 1
        ) pb
      `),
      knex.raw("true")
    )
    .where(function () {
      this.whereRaw("pb.expiry_date IS NOT NULL AND pb.expiry_date <= CURRENT_DATE + interval '30 days'")
        .orWhereRaw("ps.total_stock <= (p.min_stock + p.buffer_stock)");
    })
    .orderBy("defecta_reason")
    .orderBy("ps.total_stock", "asc");

     // query untuk total count
    const queryCount = knex
      .count<{ total: number }[]>("* as total")
      .from(baseQuery.clone().as("x"))
      .first();
    
    // eksekusi query & count secara paralel
    const [data, count] = await Promise.all([
      limit > 0
        ? baseQuery.clone().limit(limit).offset(offset)
        : baseQuery.clone(),
      queryCount,
    ]);

    return {
      data,
      total: Number(count?.total ?? 0),
      page,
      limit,
    };
  }
}
