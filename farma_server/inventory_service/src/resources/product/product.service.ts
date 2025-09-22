// product.service.ts
import { ProductRepository } from "./product.repository";
import { ProductPackagingRepository } from "../productPackaging/productPackaging.repository";
import { ProductPriceRepository } from "../productPrices/productPrices.repository";
import { DrugRegulationRepository } from "../drugRegulation/drugRegulation.repository";
import { Product, ProductWithExtras } from "./product.interface";
import { uuidv7 } from "uuidv7";

export class ProductService {
  private repo = new ProductRepository();
  private packagingRepo = new ProductPackagingRepository();
  private priceRepo = new ProductPriceRepository();
  private drugRegulationRepo = new DrugRegulationRepository();

  async create(data: Partial<Product>) {
    data.id = uuidv7();
    const trx = await this.repo.knex.transaction();
    try {
      let existTenantSKU = await trx("products")
        .where({ tenant_id: data.tenant_id, sku: data.sku })
        .first();
      if (existTenantSKU) {
        throw new Error("SKU already exists for this tenant");
      }
      const product = await this.repo.createTransaction(trx, {
        id: data.id,
        tenant_id: data.tenant_id!,
        name: data.name!,
        sku: data.sku!,
        barcode: data.barcode,
        brand: data.brand,
        product_type: data.product_type,
        description: data.description,
        image_url: data.image_url,
        category_id: data.category_id,
        manufacture_id: data.manufacture_id,
        supplier_id: data.supplier_id,
        min_stock: data.min_stock || 0,
        max_stock: data.max_stock || 0,
        unit: data.unit!,
        requires_batch: data.requires_batch || false,
        requires_expiry: data.requires_expiry || false,
        buy_price: data.buy_price || 0,
        sell_price: data.sell_price || 0,
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      const pl_uuid1 = uuidv7();
      const pl_uuid2 = uuidv7();
      const pl_uuid3 = uuidv7();
      const packaging_levels = [
        {
          id: pl_uuid1,
          product_id: data.id, // Temporary fixed UUID for root packaging level
          parent_id: null,
          name: data.packaging_primary?.name, // Use provided name or default to "Box"
          code: Math.random().toString(36).substring(2, 8).toUpperCase(),
          level: 1,
          quantity: data.packaging_primary?.quantity || 1,
          is_primary: true,
        },
        {
          id: pl_uuid2,
          product_id: data.id, // Temporary fixed UUID for secondary packaging level
          parent_id: pl_uuid1,
          name: data.packaging_secondary?.name, // Use provided name or default to "Pack"
          code: Math.random().toString(36).substring(2, 8).toUpperCase(),
          quantity: data.packaging_secondary?.quantity || 1,
          level: 2,
          is_primary: false,
        },
        {
          id: pl_uuid3,
          product_id: data.id, // Temporary fixed UUID for tertiary packaging level
          parent_id: pl_uuid2,
          name: data.packaging_tertiary?.name, // Use provided name or default to "PCS"
          code: Math.random().toString(36).substring(2, 8).toUpperCase(),
          quantity: data.packaging_tertiary?.quantity || 1,
          level: 3,
          is_primary: false,
        },
      ];
      await this.packagingRepo.createTxMany(trx, packaging_levels);
      let priceLevels = await trx("customer_groups").select("id");
      priceLevels = priceLevels.length ? priceLevels : []; // Default customer group if none exist
      let insertedPrices = [];
      for (let item of (data.product_prices as any) || []) {
        const group = priceLevels.find((g) => g.id === item.customer_group_id);
        // Usage discount_percent formula: ROUND(((base_price - final_price) / base_price) * 100, 2) AS discount_percent
        if (group) {
          insertedPrices.push({
            product_id: data.id,
            customer_group_id: group.id,
            base_price: item.base_price || 0,
            discount_percent:
              item.base_price && item.final_price
                ? Math.round(
                    ((item.base_price - item.final_price) / item.base_price) *
                      10000
                  ) / 100
                : 0,
          });
        }
      }
      if (insertedPrices.length > 0) {
        await this.priceRepo.createTxMany(trx, insertedPrices);
      }
      await this.drugRegulationRepo.createTransaction(trx, {
        id: uuidv7(),
        product_id: data.id,
        drug_class: (data.drug_regulations as any).drug_class || "Obat Bebas",
        requirements:
          (data.drug_regulations as any).requirements ||
          "Bisa dibeli bebas tanpa resep dokter",
        storage_requirements:
          (data.drug_regulations as any).storage_requirements ||
          "Simpan pada suhu ruangan, hindari sinar matahari langsung",
        requires_prescription:
          (data.drug_regulations as any).requires_prescription || false,
        is_active: true,
      });
      await trx("product_stocks").insert({
        id: uuidv7(),
        tenant_id: data.tenant_id!,
        product_id: data.id,
        racks_id: data.rack_id,
        quantity: 0,
        reserved_stock: 0,
        available_stock: 0,
      });
      await trx.commit();
      return product;
    } catch (error) {
      console.log(error);
      await trx.rollback();
      throw error;
    }
  }

  findAll(
    tenantId?: string,
    page: number = 1,
    limit: number = 10,
    query?: any
  ) {
    return this.repo.findAll(tenantId, page, limit, query);
  }

  async findById(id: string) {
    let row = await this.repo.findById(id);
    if (!row) {
      throw new Error("Product not found");
    }
    const data = row as ProductWithExtras;

    const levels = data.packaging_levels;

    data.packaging_primary = levels?.["1"] || null;
    data.packaging_secondary = levels?.["2"] || null;
    data.packaging_tertiary = levels?.["3"] || null;

    delete data.packaging_levels;

    return data;
  }

  async update(id: string, data: Partial<Product>) {
    const trx = await this.repo.knex.transaction();
    try {
      let existTenantSKU = await trx("products")
        .where({ tenant_id: data.tenant_id, sku: data.sku, id })
        .first();
      if (existTenantSKU) {
        if (existTenantSKU.sku === data.sku) {
          // If the SKU is the same as the existing one, allow the update
        } else {
          throw new Error("SKU already exists for this tenant");
        }
      }else{
        throw new Error("Product not found");
      }
      const updatedProduct = await this.repo.updateTransaction(trx, id, {
        id: data.id,
        tenant_id: data.tenant_id!,
        name: data.name!,
        sku: data.sku!,
        barcode: data.barcode,
        brand: data.brand,
        product_type: data.product_type,
        description: data.description,
        image_url: data.image_url,
        category_id: data.category_id,
        manufacture_id: data.manufacture_id,
        supplier_id: data.supplier_id,
        min_stock: data.min_stock || 0,
        max_stock: data.max_stock || 0,
        unit: data.unit!,
        requires_batch: data.requires_batch || false,
        requires_expiry: data.requires_expiry || false,
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      if (
        data.packaging_primary ||
        data.packaging_secondary ||
        data.packaging_tertiary
      ) {
        const pl_uuid1 = uuidv7();
        const pl_uuid2 = uuidv7();
        const pl_uuid3 = uuidv7();
        const packaging_levels = [
          {
            id: pl_uuid1,
            product_id: id, // Temporary fixed UUID for root packaging level
            parent_id: null,
            name: data.packaging_primary?.name, // Use provided name or default to "Box"
            quantity: data.packaging_primary?.quantity,
            code: Math.random().toString(36).substring(2, 8).toUpperCase(),
            is_primary: true,
          },
          {
            id: pl_uuid2,
            product_id: id, // Temporary fixed UUID for secondary packaging level
            parent_id: pl_uuid1,
            name: data.packaging_secondary?.name, // Use provided name or default to "Pack"
            quantity: data.packaging_secondary?.quantity,
            code: Math.random().toString(36).substring(2, 8).toUpperCase(),
            is_primary: false,
          },
          {
            id: pl_uuid3,
            product_id: id, // Temporary fixed UUID for tertiary packaging level
            parent_id: pl_uuid2,
            name: data.packaging_tertiary?.name, // Use provided name or default to "PCS"
            quantity: data.packaging_tertiary?.quantity,
            code: Math.random().toString(36).substring(2, 8).toUpperCase(),
            is_primary: false,
          },
        ];
        await this.packagingRepo.deleteByProductIdTx(trx, id);
        await this.packagingRepo.createTxMany(trx, packaging_levels);
      }
      if (data.product_prices) {
        await this.priceRepo.deleteByProductIdTx(trx, id);
        let priceLevels = await trx("customer_groups").select("id");
        priceLevels = priceLevels.length ? priceLevels : []; // Default customer group if none exist
        let insertedPrices = [];
        for (let item of (data.product_prices as any) || []) {
          const group = priceLevels.find(
            (g) => g.id === item.customer_group_id
          );
          if (group) {
            insertedPrices.push({
              product_id: id,
              customer_group_id: group.id,
              base_price: item.base_price || 0,
              discount_percent: item.discount_percent || 0,
              final_price: item.final_price || 0,
            });
          }
        }
        if (insertedPrices.length > 0) {
          await this.priceRepo.createTxMany(trx, insertedPrices);
        }
      }
      if (data.drug_regulations) {
        await this.drugRegulationRepo.updateByProductIdTransaction(trx, id, {
          drug_class: (data.drug_regulations as any).drug_class,
          requirements: (data.drug_regulations as any).requirements,
          storage_requirements: (data.drug_regulations as any)
            .storage_requirements,
          requires_prescription: (data.drug_regulations as any)
            .requires_prescription,
          is_active: (data.drug_regulations as any).is_active,
        });
      }
      await trx.commit();
      return updatedProduct;
    } catch (error) {
      console.log(error);
      await trx.rollback();
      throw new Error("Failed to update product");
    }
  }

  async softDelete(id: string) {
    return this.repo.softDelete(id);
  }

  async getLowStockProducts(
    page: number = 1,
    limit: number = 10,
    tenantId?: string
  ) {
    return this.repo.getLowStockProducts(page, limit, tenantId);
  }

  async getDefectaProducts(page: number = 1, limit: number = 10) {
    return this.repo.getDefectaProducts(page, limit);
  }
}
