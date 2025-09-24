
import { SalesRepository } from './sales.repository';
import { SaleItems, Sales } from './sales.interface';

import { Knex } from "knex";
export class SalesService {
  private repo = new SalesRepository();

  constructor() {}

  // Define service methods here
  async getSalesInventory(tenantId: string, search?: any, status_expiry?: string, customerId?: string): Promise<Sales[]> {
    return this.repo.getSalesInventory(tenantId, search, status_expiry, customerId);
  }

  async createSale(trx: Knex.Transaction, tenantId: string, saleData: Partial<Sales>): Promise<Sales> {
    return this.repo.createSale(trx, tenantId, saleData);
  }

   // --------------------------
  // Checkout Sale with promo & multi-voucher
  // --------------------------
  async checkoutSale(
    trx: Knex.Transaction,
    tenantId: string,
    saleData: Partial<Sales>,
    items: Partial<SaleItems>[],
    voucherCodes?: string[]
  ): Promise<Sales> {

    // 1️⃣ Hitung subtotal dari items
    const subtotal = items.reduce((sum, item) => sum + (item.unit_price! * item.quantity!), 0);

    // 2️⃣ Ambil promo yang berlaku untuk item (jika ada)
    const promoDiscount = await this.calculatePromoDiscount(tenantId, items);

    // 3️⃣ Hitung diskon voucher (multi)
    let voucherDiscount = 0;
    const appliedVouchers: any[] = [];
    if (voucherCodes && voucherCodes.length) {
      for (let code of voucherCodes) {
        const voucher = await trx('vouchers')
          .where({ tenant_id: tenantId, code: code, status: 'active' })
          .andWhere('valid_until', '>=', new Date())
          .first();
        if (!voucher) continue;

        // Cek min purchase
        if (subtotal < voucher.min_purchase) continue;

        // Hitung discount
        let discount = 0;
        if (voucher.type === 'percentage') {
          discount = (subtotal - promoDiscount) * (voucher.value / 100);
        } else {
          discount = voucher.value;
        }

        // Batasi maksimal diskon
        if (voucher.max_discount && discount > voucher.max_discount) {
          discount = voucher.max_discount;
        }

        voucherDiscount += discount;

        appliedVouchers.push({
          voucher_id: voucher.id,
          discount_amount: discount
        });
      }
    }

    // 4️⃣ Hitung total
    const totalDiscount = promoDiscount + voucherDiscount;
    const total = subtotal - totalDiscount;

    // 5️⃣ Simpan sale
    const newSale = await this.repo.createSale(trx, tenantId, {
      ...saleData,
      subtotal,
      discount: totalDiscount,
      total
    });

    // 6️⃣ Simpan sale items
    await this.repo.addSaleItems(trx, tenantId, newSale.id, items);

    // 7️⃣ Simpan voucher redemption
    for (let v of appliedVouchers) {
      await trx('voucher_redemptions').insert({
        tenant_id: tenantId,
        sale_id: newSale.id,
        voucher_id: v.voucher_id,
        discount_amount: v.discount_amount,
        redeemed_at: new Date()
      });
    }

    // 8️⃣ Update stock & movements
    for (let item of items) {
      await trx('product_batches')
        .decrement('quantity', item.quantity)
        .where('product_id', item.product_id)
        .andWhere('tenant_id', tenantId);

      await trx('product_stocks')
        .decrement('quantity', item.quantity)
        .where('product_id', item.product_id)
        .andWhere('tenant_id', tenantId);

      await trx('stock_movements').insert({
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
        created_by: saleData.created_by
      });
    }

    return newSale;
  }

  // --------------------------
  // Example promo calculation (dummy)
  // --------------------------
  private async calculatePromoDiscount(tenantId: string, items: Partial<SaleItems>[]): Promise<number> {
    // Bisa diganti logic real sesuai promo table
    // Contoh: percentage 10% untuk semua items
    const subtotal = items.reduce((sum, item) => sum + (item.unit_price! * item.quantity!), 0);
    return subtotal * 0.1; // 10% discount dummy
  }

  async addSaleItems(trx: Knex.Transaction, tenantId: string, saleId: string, items: Partial<SaleItems>[]): Promise<SaleItems[]> {
    return this.repo.addSaleItems(trx, tenantId, saleId, items);
  }

  async getSaleById(tenantId: string, saleId: string): Promise<Sales | null> {
    return this.repo.getSaleById(tenantId, saleId);
  }

  async getSaleItems(tenantId: string, saleId: string): Promise<SaleItems[]> {
    return this.repo.getSaleItems(tenantId, saleId);
  }

}
