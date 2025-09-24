import { SalesRepository } from "./sales.repository";
import { SaleItems, Sales } from "./sales.interface";

import { Knex } from "knex";
import { uuidv7 } from "uuidv7";

import {
  generateCode
} from "../../utils/function";
export class SalesService {
  private repo = new SalesRepository();

  constructor() {}

  // Define service methods here
  async getSalesInventory(
    tenantId: string,
    search?: any,
    status_expiry?: string,
    customerId?: string
  ): Promise<Sales[]> {
    return this.repo.getSalesInventory(
      tenantId,
      search,
      status_expiry,
      customerId
    );
  }

  async createSale(
    trx: Knex.Transaction,
    tenantId: string,
    saleData: Partial<Sales>
  ): Promise<Sales> {
    return this.repo.createSale(trx, tenantId, saleData);
  }

  // --------------------------
  // Checkout Sale with promo & multi-voucher
  // --------------------------
  async checkoutSale(
    trx: Knex.Transaction,
    tenantId: string,
    employeeId: string,
    saleData: Partial<Sales>,
    items: Partial<SaleItems>[],
    voucherCodes?: string[]
  ): Promise<Sales> {
    let codeInvoice = await generateCode("INV");
    // Hitung subtotal dari items
    const subtotal = items.reduce(
      (sum, item) => sum + item.unit_price! * item.quantity!,
      0
    );

    // Ambil promo yang berlaku untuk item (jika ada)
    const { discount: promoDiscount, appliedPromos } = await this.calculatePromoDiscount(
      trx,
      tenantId,
      items
    );
    // console.log("Applied promos:", appliedPromos, "Promo Discount:", promoDiscount);
    
    // Hitung diskon voucher (multi)
    let voucherDiscount = 0;
    const appliedVouchers: any[] = [];
    if (voucherCodes && voucherCodes.length) {
      for (let code of voucherCodes) {
        const voucher = await trx("vouchers")
          .where({ tenant_id: tenantId, code, status: "active" })
          .andWhere("valid_until", ">=", new Date())
          .first();

        if (!voucher) continue;
        if (subtotal < voucher.min_purchase) continue;

        let discount = 0;
        if (voucher.discount_type === "percentage") {
          discount =
            (subtotal - promoDiscount) *
            (parseFloat(voucher.discount_value) / 100);
        } else {
          discount = parseFloat(voucher.discount_value);
        }

        if (
          voucher.max_discount &&
          discount > parseFloat(voucher.max_discount)
        ) {
          discount = parseFloat(voucher.max_discount);
        }

        voucherDiscount += discount;
        // console.log("Applied voucher:", code, "Discount:", discount);

        appliedVouchers.push({
          voucher_id: voucher.id,
          code: voucher.code,
          discount_amount: discount,
        });
      }
    }

    // Total diskon & total akhir
    const totalDiscount = promoDiscount + voucherDiscount;
    const total = subtotal - totalDiscount;
    // console.log(
    //   "Subtotal:",
    //   subtotal,
    //   "Total Discount:",
    //   totalDiscount,
    //   "promo Discount",
    //   promoDiscount,
    //   "Total:",
    //   total
    // );

    // Simpan sale ke DB
    const newSale = await this.repo.createSale(trx, tenantId, {
      ...saleData,
      employee_id: employeeId,
      invoice_number: codeInvoice,
      subtotal,
      discount: totalDiscount,
      total,
    });

    // Simpan sale items
    await this.repo.addSaleItems(trx, tenantId, newSale.id, items);

    let insertAppliedPromos = [];
    for(let p of appliedPromos) {
      insertAppliedPromos.push({
        id: uuidv7(),
        tenant_id: tenantId,
        sale_id: newSale.id,
        promotion_id: p.promotion_id,
        discount_amount: p.discount_amount,
        customer_id: saleData.customer_id || null,
        redeemed_at: new Date(),
      });
    }
    // console.log(insertAppliedPromos);
    
    let insertAppliedVouchers = [];
    // Simpan voucher redemption
    for (let v of appliedVouchers) {
      insertAppliedVouchers.push({
        id: uuidv7(),
        tenant_id: tenantId,
        sale_id: newSale.id,
        voucher_id: v.voucher_id,
        discount_amount: v.discount_amount,
        customer_id: saleData.customer_id || null,
        redeemed_at: new Date(),
      });
      insertAppliedPromos.push({
        id: uuidv7(),
        tenant_id: tenantId,
        sale_id: newSale.id,
        promotion_id: null,
        discount_amount: v.discount_amount,
        customer_id: saleData.customer_id || null,
        redeemed_at: new Date(),
        extra_data: {
          voucher_id: v.voucher_id,
          code: v.code
        }
      });
    }
    await trx("voucher_redemptions").insert(insertAppliedVouchers);
    await trx("promotion_redemptions").insert(insertAppliedPromos);

    // Update stock & movements
    for (let item of items) {
      await trx("product_batches")
        .decrement("quantity", item.quantity)
        .where("product_id", item.product_id)
        .andWhere("tenant_id", tenantId);

      await trx("product_stocks")
        .decrement("quantity", item.quantity)
        .where("product_id", item.product_id)
        .andWhere("tenant_id", tenantId);

      await trx("stock_movements").insert({
        tenant_id: tenantId,
        product_id: item.product_id,
        movement_type: "OUT",
        quantity: item.quantity,
        unit_cost: item.unit_price,
        reference_type: "sales",
        reference_id: newSale.id,
        batch_number: item.batch_number || null,
        expiry_date: item.expiry_date ? new Date(item.expiry_date) : null,
        notes: `Sale of ${item.quantity} units`,
        created_by: saleData.created_by,
      });
    }

    // Kembalikan data lengkap
    return {
      ...newSale,
      discount: totalDiscount,
      subtotal,
      total,
      payment_method: saleData.payment_method || "N/A",
      status: saleData.status || "completed",
    };
  }

  private async calculatePromoDiscount(
    trx: Knex.Transaction,
    tenantId: string,
    items: Partial<SaleItems>[]
  ): Promise<{ discount: number; appliedPromos: any[] }> {
    let totalDiscount = 0;
    const appliedPromos: any[] = [];

    // Ambil semua promo aktif untuk tenant
    const today = new Date();
    const promos = await trx("promotions")
      .where({ tenant_id: tenantId, status: "active" })
      .andWhere("start_date", "<=", today)
      .andWhere("end_date", ">=", today);

    for (const promo of promos) {
      let promoDiscount = 0;

      if (promo.discount_type === "percentage") {
        // Diskon persentase untuk semua item
        const subtotal = items.reduce(
          (sum, i) => sum + i.unit_price! * i.quantity!,
          0
        );
        if (subtotal >= promo.min_purchase!) {
          promoDiscount = subtotal * (parseFloat(promo.discount_value) / 100);
          if (
            promo.max_discount &&
            promoDiscount > parseFloat(promo.max_discount)
          ) {
            promoDiscount = parseFloat(promo.max_discount);
          }
        }
      } else if (promo.discount_type === "nominal") {
        // Diskon nominal tetap
        const subtotal = items.reduce(
          (sum, i) => sum + i.unit_price! * i.quantity!,
          0
        );
        if (subtotal >= promo.min_purchase!) {
          promoDiscount = parseFloat(promo.discount_value);
          if (
            promo.max_discount &&
            promoDiscount > parseFloat(promo.max_discount)
          ) {
            promoDiscount = parseFloat(promo.max_discount);
          }
        }
      } else if (promo.discount_type === "buy_x_get_y") {
        // Diskon buy_x_get_y
        const promoRule = await trx("promotion_buy_x_get_y")
          .where({ promotion_id: promo.id })
          .first();
        if (promoRule) {
          for (const item of items) {
            const freeQty =
              Math.floor(item.quantity! / promoRule.buy_quantity) *
              promoRule.free_quantity;
            promoDiscount += freeQty * item.unit_price!;
          }
        }
      } else if (promo.discount_type === "bundle") {
        // Diskon bundle
        const bundleProducts = await trx("promotion_bundle_products").where({
          promotion_id: promo.id,
        });
        for (const bundle of bundleProducts) {
          const item = items.find((i) => i.product_id === bundle.product_id);
          if (item && item.quantity! >= bundle.min_quantity) {
            let bundleDisc = 0;
            if (bundle.bundle_discount_type === "percentage") {
              bundleDisc =
                item.unit_price! *
                item.quantity! *
                (parseFloat(bundle.bundle_discount_value) / 100);
            } else {
              bundleDisc = parseFloat(bundle.bundle_discount_value);
            }
            promoDiscount += bundleDisc;
          }
        }
      }

      if (promoDiscount > 0) {
        totalDiscount += promoDiscount;
        appliedPromos.push({
          promotion_id: promo.id,
          discount_amount: promoDiscount,
        });
      }
    }

    return { discount: totalDiscount, appliedPromos };
  }

  async addSaleItems(
    trx: Knex.Transaction,
    tenantId: string,
    saleId: string,
    items: Partial<SaleItems>[]
  ): Promise<SaleItems[]> {
    return this.repo.addSaleItems(trx, tenantId, saleId, items);
  }

  async getSaleById(tenantId: string, saleId: string): Promise<Sales | null> {
    return this.repo.getSaleById(tenantId, saleId);
  }

  async getSaleItems(tenantId: string, saleId: string): Promise<SaleItems[]> {
    return this.repo.getSaleItems(tenantId, saleId);
  }
}
