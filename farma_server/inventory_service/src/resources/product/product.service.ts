// product.service.ts
import { ProductRepository } from "./product.repository";
import { ProductPackagingRepository } from "../productPackaging/productPackaging.repository";
import { ProductPriceRepository } from "../productPrices/productPrices.repository";
import { DrugRegulationRepository } from "../drugRegulation/drugRegulation.repository";
import { Product } from "./product.interface";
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
      const product = await this.repo.createTransaction(trx, data);
      const packaging_levels = [
        {
          product_id: "01991514-5f7a-7e0c-8a74-fd574e9296ae", // Temporary fixed UUID for root packaging level
          parent_id: null,
          name: data.packaging_primary?.name, // Use provided name or default to "Box"
          quantity: data.packaging_primary?.quantity,
          is_primary: true,
        },
        {
          product_id: "01991514-5f7a-771b-963f-52286a9625d9", // Temporary fixed UUID for secondary packaging level
          parent_id: "01991514-5f7a-7e0c-8a74-fd574e9296ae",
          name: data.packaging_secondary?.name, // Use provided name or default to "Pack"
          quantity: data.packaging_secondary?.quantity,
          is_primary: false,
        },
        {
          product_id: "01991514-5f7a-7819-be3d-f71d9cdc0761", // Temporary fixed UUID for tertiary packaging level
          parent_id: "01991514-5f7a-771b-963f-52286a9625d9",
          name: data.packaging_tertiary?.name, // Use provided name or default to "PCS"
          quantity: data.packaging_tertiary?.quantity,
          is_primary: false,
        },
      ];
      await this.packagingRepo.createTxMany(trx, packaging_levels);
      let priceLevels = await trx("customer_groups").select("id");
      priceLevels = priceLevels.length ? priceLevels : []; // Default customer group if none exist
      let insertedPrices = priceLevels.map((group) => ({
        product_id: product.id,
        customer_group_id: group.id,
        base_price: 0.0,
        discount_percent: 0.0,
        final_price: 0.0, // Will be calculated by trigger
      }));
      await this.priceRepo.createTxMany(trx, insertedPrices);
      await this.drugRegulationRepo.createTransaction(trx, {
        product_id: product.id,
        drug_class: (data.drug_regulations as any).drug_class || "Obat Bebas",
        requirements: (data.drug_regulations as any).requirements || "Bisa dibeli bebas tanpa resep dokter",
        storage_requirements: (data.drug_regulations as any).storage_requirements || "Simpan pada suhu ruangan, hindari sinar matahari langsung",
        requires_prescription: (data.drug_regulations as any).requires_prescription || false,
        is_active: true,
      });
      await trx.commit();
      return product;
    } catch (error) {
      await trx.rollback();
      throw new Error("Failed to create product");
    }
  }

  findAll(tenantId?: string) {
    return this.repo.findAll(tenantId);
  }

  findById(id: string) {
    return this.repo.findById(id);
  }

  update(id: string, data: Partial<Product>) {
    return this.repo.update(id, data);
  }

  softDelete(id: string) {
    return this.repo.softDelete(id);
  }
}
