import { 
  GoodsReceipt, 
  ReceiptItem, 
  ReceiptStatus, 
  FinanceStatus 
} from '../types/receipt-types';
import { PrismaClient } from '@prisma/client';

/**
 * Database layer untuk penerimaan barang
 * Mengintegrasikan dengan database relasional untuk inventory, purchasing, finance, POS
 */
export class ReceiptDatabaseManager {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Membuat penerimaan barang baru dengan integrasi ke semua tabel terkait
   */
  async createGoodsReceipt(receipt: Omit<GoodsReceipt, 'id' | 'createdAt' | 'updatedAt'>): Promise<GoodsReceipt> {
    try {
      // Gunakan transaction untuk memastikan semua data terinput dengan konsisten
      return await this.prisma.$transaction(async (tx: any) => {
        // 1. Buat header penerimaan barang
        const createdReceipt = await tx.goodsReceipt.create({
          data: {
            receiptNumber: receipt.receiptNumber,
            purchaseOrderId: receipt.purchaseOrderId,
            supplierId: receipt.supplierId,
            supplierName: receipt.supplierName,
            invoiceNumber: receipt.invoiceNumber,
            date: new Date(receipt.date),
            dueDate: new Date(receipt.dueDate),
            notes: receipt.notes,
            status: receipt.status,
            subtotal: receipt.subtotal,
            tax: receipt.tax,
            discount: receipt.discount,
            total: receipt.total,
            createdBy: receipt.createdBy,
            financeStatus: receipt.financeStatus,
            paymentMethod: receipt.paymentMethod,
            paymentReference: receipt.paymentReference,
            paymentDate: receipt.paymentDate ? new Date(receipt.paymentDate) : null,
            branchId: receipt.branchId
          }
        });

        // 2. Buat detail item penerimaan
        const receiptItems = await Promise.all(
          receipt.items.map(async (item) => {
            const createdItem = await tx.goodsReceiptItem.create({
              data: {
                goodsReceiptId: createdReceipt.id,
                productId: item.productId,
                productName: item.productName,
                productSku: item.productSku,
                batch: item.batch,
                expiryDate: new Date(item.expiryDate),
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
                taxPercentage: item.taxPercentage ?? 0,
                taxAmount: item.taxAmount ?? 0,
                discountPercentage: item.discountPercentage ?? 0,
                discountAmount: item.discountAmount ?? 0,
                total: item.total
              }
            });
            
            // 3. Update stok inventori
            await tx.productStock.update({
              where: {
                productId_batch: {
                  productId: item.productId,
                  batch: item.batch || 'default'
                }
              },
              data: {
                quantity: {
                  increment: item.quantity
                },
                lastUpdated: new Date()
              }
            });

            // 4. Catat pergerakan stok
            await tx.stockMovement.create({
              data: {
                productId: item.productId,
                movementType: 'in',
                quantity: item.quantity,
                sourceId: createdReceipt.id,
                sourceType: 'goods_receipt',
                referenceNumber: receipt.receiptNumber,
                notes: `Penerimaan Barang: ${receipt.receiptNumber}`,
                batch: item.batch,
                expiryDate: new Date(item.expiryDate),
                createdBy: receipt.createdBy,
                branchId: receipt.branchId
              }
            });

            // 5. Update harga produk di POS jika perlu
            const product = await tx.product.findUnique({
              where: { id: item.productId }
            });

            if (product) {
              // Hanya perbarui harga beli jika berbeda atau lebih baru
              if (!product.lastPurchaseDate || new Date(receipt.date) >= new Date(product.lastPurchaseDate)) {
                await tx.product.update({
                  where: { id: item.productId },
                  data: {
                    purchasePrice: item.unitPrice,
                    lastPurchaseDate: new Date(receipt.date),
                    lastPurchasePrice: item.unitPrice
                  }
                });

                // Update harga jual yang disarankan berdasarkan margin default
                const defaultMargin = 0.3; // 30% default margin
                const suggestedSellingPrice = Math.ceil(item.unitPrice * (1 + defaultMargin));
                
                await tx.productPricing.upsert({
                  where: {
                    productId_effectiveDate: {
                      productId: item.productId,
                      effectiveDate: new Date()
                    }
                  },
                  create: {
                    productId: item.productId,
                    purchasePrice: item.unitPrice,
                    suggestedSellingPrice: suggestedSellingPrice,
                    margin: suggestedSellingPrice - item.unitPrice,
                    marginPercentage: defaultMargin * 100,
                    effectiveDate: new Date(),
                    updatedBy: receipt.createdBy
                  },
                  update: {
                    purchasePrice: item.unitPrice,
                    suggestedSellingPrice: suggestedSellingPrice,
                    margin: suggestedSellingPrice - item.unitPrice,
                    marginPercentage: defaultMargin * 100,
                    updatedBy: receipt.createdBy
                  }
                });
              }
            }

            return createdItem;
          })
        );

        // 6. Jika ada PO terkait, update statusnya
        if (receipt.purchaseOrderId) {
          await tx.purchaseOrder.update({
            where: { id: receipt.purchaseOrderId },
            data: {
              status: 'received',
              updatedAt: new Date()
            }
          });
        }

        // 7. Buat invoice di finance
        const createdInvoice = await tx.purchaseInvoice.create({
          data: {
            invoiceNumber: receipt.invoiceNumber || `INV-${receipt.receiptNumber}`,
            referenceId: createdReceipt.id,
            referenceType: 'goods_receipt',
            invoiceDate: new Date(receipt.date),
            dueDate: new Date(receipt.dueDate),
            supplierId: receipt.supplierId,
            supplierName: receipt.supplierName,
            amount: receipt.subtotal,
            tax: receipt.tax,
            discount: receipt.discount,
            total: receipt.total,
            status: receipt.financeStatus,
            paymentMethod: receipt.paymentMethod,
            paymentReference: receipt.paymentReference,
            paymentDate: receipt.paymentDate ? new Date(receipt.paymentDate) : null,
            notes: receipt.notes,
            createdBy: receipt.createdBy
          }
        });

        return {
          ...createdReceipt,
          items: receiptItems.map(item => ({
            ...item,
            productName: item.productName
          })) as unknown as ReceiptItem[]
        };
      });
    } catch (error) {
      console.error('Error creating goods receipt in database:', error);
      throw error;
    }
  }

  /**
   * Mengupdate penerimaan barang yang sudah ada
   */
  async updateGoodsReceipt(receiptId: string, updates: Partial<GoodsReceipt>): Promise<GoodsReceipt> {
    try {
      const updatedReceipt = await this.prisma.goodsReceipt.update({
        where: { id: receiptId },
        data: {
          receiptNumber: updates.receiptNumber,
          supplierId: updates.supplierId,
          supplierName: updates.supplierName,
          invoiceNumber: updates.invoiceNumber,
          date: updates.date ? new Date(updates.date) : undefined,
          dueDate: updates.dueDate ? new Date(updates.dueDate) : undefined,
          notes: updates.notes,
          status: updates.status,
          financeStatus: updates.financeStatus,
          paymentMethod: updates.paymentMethod,
          paymentReference: updates.paymentReference,
          paymentDate: updates.paymentDate ? new Date(updates.paymentDate) : undefined,
          updatedAt: new Date()
        },
        include: {
          items: true
        }
      });

      // Jika status finance berubah, update invoice terkait
      if (updates.financeStatus) {
        await this.prisma.purchaseInvoice.updateMany({
          where: {
            referenceId: receiptId,
            referenceType: 'goods_receipt'
          },
          data: {
            status: updates.financeStatus,
            paymentMethod: updates.paymentMethod,
            paymentReference: updates.paymentReference,
            paymentDate: updates.paymentDate ? new Date(updates.paymentDate) : undefined,
            updatedAt: new Date()
          }
        });
      }

      return updatedReceipt as unknown as GoodsReceipt;
    } catch (error) {
      console.error(`Error updating goods receipt ${receiptId} in database:`, error);
      throw error;
    }
  }

  /**
   * Mendapatkan semua penerimaan barang dengan filter dan pagination
   */
  async getAllGoodsReceipts(
    page = 1,
    limit = 10,
    filters?: {
      startDate?: Date | string;
      endDate?: Date | string;
      supplierId?: string;
      status?: ReceiptStatus;
      financeStatus?: FinanceStatus;
    }
  ): Promise<{ data: GoodsReceipt[]; total: number; page: number; limit: number }> {
    try {
      const where: any = {};

      if (filters) {
        if (filters.startDate || filters.endDate) {
          where.date = {};
          if (filters.startDate) where.date.gte = new Date(filters.startDate);
          if (filters.endDate) where.date.lte = new Date(filters.endDate);
        }
        if (filters.supplierId) where.supplierId = filters.supplierId;
        if (filters.status) where.status = filters.status;
        if (filters.financeStatus) where.financeStatus = filters.financeStatus;
      }

      const [data, total] = await Promise.all([
        this.prisma.goodsReceipt.findMany({
          where,
          include: {
            items: true
          },
          skip: (page - 1) * limit,
          take: limit,
          orderBy: {
            date: 'desc'
          }
        }),
        this.prisma.goodsReceipt.count({ where })
      ]);

      return {
        data: data as unknown as GoodsReceipt[],
        total,
        page,
        limit
      };
    } catch (error) {
      console.error('Error fetching goods receipts from database:', error);
      throw error;
    }
  }

  /**
   * Mendapatkan detail penerimaan barang berdasarkan ID
   */
  async getGoodsReceiptById(receiptId: string): Promise<GoodsReceipt | null> {
    try {
      const receipt = await this.prisma.goodsReceipt.findUnique({
        where: { id: receiptId },
        include: {
          items: true
        }
      });

      if (!receipt) return null;

      return receipt as unknown as GoodsReceipt;
    } catch (error) {
      console.error(`Error fetching goods receipt ${receiptId} from database:`, error);
      throw error;
    }
  }

  /**
   * Mendapatkan detail penerimaan barang berdasarkan nomor penerimaan
   */
  async getGoodsReceiptByNumber(receiptNumber: string): Promise<GoodsReceipt | null> {
    try {
      const receipt = await this.prisma.goodsReceipt.findFirst({
        where: { receiptNumber },
        include: {
          items: true
        }
      });

      if (!receipt) return null;

      return receipt as unknown as GoodsReceipt;
    } catch (error) {
      console.error(`Error fetching goods receipt ${receiptNumber} from database:`, error);
      throw error;
    }
  }

  /**
   * Menghapus penerimaan barang (soft delete)
   * Ini akan mengubah status menjadi 'cancelled' dan mengembalikan stok
   */
  async cancelGoodsReceipt(receiptId: string, cancelledBy: string): Promise<boolean> {
    try {
      return await this.prisma.$transaction(async (tx: any) => {
        // Dapatkan receipt yang akan dibatalkan
        const receipt = await tx.goodsReceipt.findUnique({
          where: { id: receiptId },
          include: { items: true }
        });

        if (!receipt) throw new Error('Receipt not found');

        if (receipt.status === 'cancelled') {
          throw new Error('Receipt is already cancelled');
        }

        // Update receipt status
        await tx.goodsReceipt.update({
          where: { id: receiptId },
          data: {
            status: 'cancelled',
            updatedAt: new Date()
          }
        });

        // Kembalikan stok untuk setiap item
        for (const item of receipt.items) {
          // Kurangi stok
          await tx.productStock.update({
            where: {
              productId_batch: {
                productId: item.productId,
                batch: item.batch || 'default'
              }
            },
            data: {
              quantity: {
                decrement: item.quantity
              },
              lastUpdated: new Date()
            }
          });

          // Catat pergerakan stok
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              movementType: 'out',
              quantity: item.quantity,
              sourceId: receiptId,
              sourceType: 'goods_receipt_cancel',
              referenceNumber: receipt.receiptNumber,
              notes: `Pembatalan Penerimaan Barang: ${receipt.receiptNumber}`,
              batch: item.batch,
              createdBy: cancelledBy
            }
          });
        }

        // Update invoice terkait
        await tx.purchaseInvoice.updateMany({
          where: {
            referenceId: receiptId,
            referenceType: 'goods_receipt'
          },
          data: {
            status: 'cancelled',
            updatedAt: new Date()
          }
        });

        // Jika ada PO terkait, kembalikan statusnya
        if (receipt.purchaseOrderId) {
          await tx.purchaseOrder.update({
            where: { id: receipt.purchaseOrderId },
            data: {
              status: 'approved', // Kembali ke status yang bisa diterima lagi
              updatedAt: new Date()
            }
          });
        }

        return true;
      });
    } catch (error) {
      console.error(`Error cancelling goods receipt ${receiptId} in database:`, error);
      throw error;
    }
  }

  /**
   * Validasi apakah nomor penerimaan sudah digunakan
   */
  async isReceiptNumberUnique(receiptNumber: string): Promise<boolean> {
    try {
      const existing = await this.prisma.goodsReceipt.findFirst({
        where: { receiptNumber }
      });

      return !existing;
    } catch (error) {
      console.error(`Error checking receipt number uniqueness for ${receiptNumber}:`, error);
      throw error;
    }
  }
}

// Singleton instance
export const receiptDatabase = new ReceiptDatabaseManager();
