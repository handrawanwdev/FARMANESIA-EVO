import { PrismaClient } from '@prisma/client';
import { format } from 'date-fns';
import {
  PurchaseOrder,
  CreatePurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
  ApprovePurchaseOrderRequest,
  ReceivePurchaseOrderRequest,
  CreateDefectaItemRequest,
  PurchaseOrderStatus,
} from '../types/purchasing';

const prisma = new PrismaClient();

/**
 * Purchasing Service
 * Handles all operations related to purchase orders, items, and defecta
 */
export default class PurchasingService {
  /**
   * Generate a unique purchase order number
   */
  private async generateOrderNumber(): Promise<string> {
    const date = format(new Date(), 'yyyyMMdd');
    const latestPO = await prisma.purchaseOrder.findFirst({
      where: {
        orderNumber: {
          startsWith: `PO-${date}`,
        },
      },
      orderBy: {
        orderNumber: 'desc',
      },
    });

    let sequence = 1;
    if (latestPO) {
      const parts = latestPO.orderNumber.split('-');
      if (parts.length === 3) {
        sequence = parseInt(parts[2], 10) + 1;
      }
    }

    // Format with leading zeros (4 digits)
    return `PO-${date}-${sequence.toString().padStart(4, '0')}`;
  }

  /**
   * Get all purchase orders with optional filtering
   */
  async getPurchaseOrders(tenantId: string, filters?: {
    status?: PurchaseOrderStatus | PurchaseOrderStatus[],
    supplierId?: string,
    fromDate?: Date,
    toDate?: Date,
    search?: string
  }) {
    const statusCondition = filters?.status
      ? Array.isArray(filters.status)
        ? { in: filters.status }
        : filters.status
      : undefined;

    return prisma.purchaseOrder.findMany({
      where: {
        tenantId,
        ...(statusCondition && { status: statusCondition }),
        ...(filters?.supplierId && { supplierId: filters.supplierId }),
        ...(filters?.fromDate && filters?.toDate && {
          orderDate: {
            gte: filters.fromDate,
            lte: filters.toDate,
          },
        }),
        ...(filters?.search && {
          OR: [
            { orderNumber: { contains: filters.search, mode: 'insensitive' } },
            { notes: { contains: filters.search, mode: 'insensitive' } },
          ],
        }),
      },
      include: {
        items: true,
        statuses: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
        },
      },
      orderBy: {
        orderDate: 'desc',
      },
    });
  }

  /**
   * Get purchase order by ID
   */
  async getPurchaseOrderById(id: string, tenantId: string) {
    return prisma.purchaseOrder.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        items: true,
        statuses: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  /**
   * Create new purchase order
   */
  async createPurchaseOrder(data: CreatePurchaseOrderRequest, tenantId: string) {
    const orderNumber = await this.generateOrderNumber();
    const orderDate = new Date();

    // Calculate totals
    let totalAmount = 0;
    const items = data.items.map(item => {
      // Calculate item total price
      const itemTotal = (item.quantity * item.unitPrice) - 
        (item.discount || 0) + 
        (item.tax || 0);
      
      totalAmount += itemTotal;
      
      return {
        ...item,
        totalPrice: itemTotal,
        status: 'pending',
        tenantId,
      };
    });

    // Apply discounts and taxes
    if (data.discountValue && data.discountValue > 0) {
      if (data.discountType === 'percentage') {
        totalAmount = totalAmount * (1 - data.discountValue / 100);
      } else {
        totalAmount = totalAmount - data.discountValue;
      }
    }

    if (data.taxRate && data.taxRate > 0 && !data.taxIncluded) {
      totalAmount += totalAmount * (data.taxRate / 100);
    }

    // Add shipping
    if (data.shippingCost) {
      totalAmount += data.shippingCost;
    }

    return prisma.$transaction(async (prisma) => {
      // Create purchase order
      const purchaseOrder = await prisma.purchaseOrder.create({
        data: {
          orderNumber,
          supplierId: data.supplierId,
          orderDate,
          expectedDelivery: data.expectedDelivery,
          totalAmount,
          status: 'draft',
          notes: data.notes,
          paymentTerms: data.paymentTerms,
          paymentStatus: 'unpaid',
          currency: data.currency || 'IDR',
          discountType: data.discountType,
          discountValue: data.discountValue || 0,
          taxIncluded: data.taxIncluded || false,
          taxRate: data.taxRate || 0,
          shippingCost: data.shippingCost || 0,
          defectaSource: data.defectaSource || false,
          tenantId,
          items: {
            create: items,
          },
          statuses: {
            create: {
              status: 'draft',
              tenantId,
            },
          },
        },
      });

      // If created from defecta, update defecta items
      if (data.defectaSource) {
        await this.updateDefectaItemsForPurchaseOrder(
          items.map(item => item.productId).filter(Boolean) as string[],
          purchaseOrder.id,
          tenantId
        );
      }

      return purchaseOrder;
    });
  }

  /**
   * Update purchase order
   */
  async updatePurchaseOrder(id: string, data: UpdatePurchaseOrderRequest, tenantId: string, updatedBy?: string) {
    const purchaseOrder = await prisma.purchaseOrder.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        items: true,
      },
    });

    if (!purchaseOrder) {
      throw new Error('Purchase order not found');
    }

    // Check if status is changing
    const isStatusChange = data.status && data.status !== purchaseOrder.status;

    return prisma.$transaction(async (prisma) => {
      // Update purchase order
      const updatedPO = await prisma.purchaseOrder.update({
        where: {
          id,
        },
        data: {
          ...(data.expectedDelivery && { expectedDelivery: data.expectedDelivery }),
          ...(data.status && { status: data.status }),
          ...(data.notes && { notes: data.notes }),
          ...(data.paymentTerms && { paymentTerms: data.paymentTerms }),
          ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
          ...(data.discountType && { discountType: data.discountType }),
          ...(typeof data.discountValue !== 'undefined' && { discountValue: data.discountValue }),
          ...(typeof data.taxIncluded !== 'undefined' && { taxIncluded: data.taxIncluded }),
          ...(typeof data.taxRate !== 'undefined' && { taxRate: data.taxRate }),
          ...(typeof data.shippingCost !== 'undefined' && { shippingCost: data.shippingCost }),
          ...(data.attachments && { attachments: JSON.stringify(data.attachments) }),
        },
      });

      // Add status history if status changed
      if (isStatusChange) {
        await prisma.purchaseStatus.create({
          data: {
            purchaseOrderId: id,
            status: data.status as string,
            changedBy: updatedBy,
            tenantId,
          },
        });
      }

      return updatedPO;
    });
  }

  /**
   * Approve or reject purchase order
   */
  async approvePurchaseOrder(id: string, data: ApprovePurchaseOrderRequest, approved: boolean, tenantId: string) {
    return prisma.$transaction(async (prisma) => {
      // Update purchase order
      const updatedPO = await prisma.purchaseOrder.update({
        where: {
          id,
          tenantId,
        },
        data: {
          approvalStatus: approved ? 'approved' : 'rejected',
          approvedBy: data.approvedBy,
          approvedAt: new Date(),
          status: approved ? 'sent' : 'cancelled',
        },
      });

      // Add status history
      await prisma.purchaseStatus.create({
        data: {
          purchaseOrderId: id,
          status: approved ? 'approved' : 'rejected',
          notes: data.notes,
          changedBy: data.approvedBy,
          tenantId,
        },
      });

      return updatedPO;
    });
  }

  /**
   * Process goods reception for a purchase order
   */
  async receivePurchaseOrder(id: string, data: ReceivePurchaseOrderRequest, tenantId: string) {
    const purchaseOrder = await prisma.purchaseOrder.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        items: true,
      },
    });

    if (!purchaseOrder) {
      throw new Error('Purchase order not found');
    }

    if (purchaseOrder.status === 'cancelled') {
      throw new Error('Cannot receive items for a cancelled purchase order');
    }

    return prisma.$transaction(async (prisma) => {
      // Update items with received quantities
      const itemUpdates = data.items.map(async (item) => {
        const poItem = purchaseOrder.items.find(i => i.id === item.id);
        if (!poItem) {
          throw new Error(`Item ${item.id} not found in purchase order`);
        }

        // Calculate new total received
        const newReceivedQuantity = poItem.receivedQuantity + item.receivedQuantity;
        
        // Determine item status
        let itemStatus = 'pending';
        if (newReceivedQuantity >= poItem.quantity) {
          itemStatus = 'received';
        } else if (newReceivedQuantity > 0) {
          itemStatus = 'partial';
        }

        // Update item
        return prisma.purchaseItem.update({
          where: {
            id: item.id,
          },
          data: {
            receivedQuantity: newReceivedQuantity,
            status: itemStatus,
            ...(item.batchNumber && { batchNumber: item.batchNumber }),
            ...(item.expiryDate && { expiryDate: item.expiryDate }),
            ...(item.notes && { notes: item.notes }),
          },
        });
      });

      await Promise.all(itemUpdates);

      // Check all items status to determine overall PO status
      const updatedItems = await prisma.purchaseItem.findMany({
        where: {
          purchaseOrderId: id,
        },
      });

      const allReceived = updatedItems.every(item => item.status === 'received');
      const anyReceived = updatedItems.some(item => item.status === 'received' || item.status === 'partial');
      const purchaseOrderStatus = allReceived ? 'completed' : (anyReceived ? 'partial' : 'sent');

      // Update purchase order
      const updatedPO = await prisma.purchaseOrder.update({
        where: {
          id,
        },
        data: {
          status: purchaseOrderStatus,
          receivedBy: data.receivedBy,
          receivedAt: data.receivedAt,
        },
      });

      // Add status history
      await prisma.purchaseStatus.create({
        data: {
          purchaseOrderId: id,
          status: 'items_received',
          notes: data.notes,
          changedBy: data.receivedBy,
          tenantId,
        },
      });

      // Update inventory if integrated with inventory module
      // This would typically call another service to update stock levels

      return updatedPO;
    });
  }

  /**
   * Get defecta items (low stock items)
   */
  async getDefectaItems(tenantId: string, filters?: {
    status?: string,
    priority?: string,
    search?: string
  }) {
    return prisma.defectaItem.findMany({
      where: {
        tenantId,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.priority && { priority: filters.priority }),
        ...(filters?.search && {
          OR: [
            { productName: { contains: filters.search, mode: 'insensitive' } },
            { notes: { contains: filters.search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: [
        {
          priority: 'desc',
        },
        {
          currentStock: 'asc',
        },
      ],
    });
  }

  /**
   * Create defecta item
   */
  async createDefectaItem(data: CreateDefectaItemRequest, tenantId: string) {
    return prisma.defectaItem.create({
      data: {
        ...data,
        tenantId,
      },
    });
  }

  /**
   * Mark defecta items as added to purchase order
   */
  private async updateDefectaItemsForPurchaseOrder(productIds: string[], purchaseOrderId: string, tenantId: string) {
    if (!productIds.length) return;

    return prisma.defectaItem.updateMany({
      where: {
        productId: {
          in: productIds,
        },
        tenantId,
      },
      data: {
        status: 'ordered',
        addedToPO: true,
        purchaseOrderRef: purchaseOrderId,
      },
    });
  }

  /**
   * Generate and update supplier performance analytics
   */
  async updateSupplierAnalytics(supplierId: string, supplierName: string, tenantId: string) {
    // Get all completed purchase orders for this supplier
    const orders = await prisma.purchaseOrder.findMany({
      where: {
        supplierId,
        tenantId,
        status: {
          in: ['completed', 'partial'],
        },
      },
      include: {
        statuses: true,
      },
      orderBy: {
        orderDate: 'desc',
      },
    });

    if (!orders.length) return;

    // Calculate metrics
    const totalOrders = orders.length;
    const totalAmount = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const lastOrder = orders[0].orderDate;

    // Count on-time/late deliveries
    let onTimeDelivery = 0;
    let lateDelivery = 0;
    let qualityIssues = 0;

    for (const order of orders) {
      if (order.expectedDelivery && order.receivedAt) {
        if (order.receivedAt <= order.expectedDelivery) {
          onTimeDelivery++;
        } else {
          lateDelivery++;
        }
      }

      // Check for quality issues (rejected items)
      const hasQualityIssues = order.statuses.some(s => 
        s.status === 'rejected' || s.notes?.toLowerCase().includes('quality')
      );
      
      if (hasQualityIssues) {
        qualityIssues++;
      }
    }

    // Calculate performance score (0-100)
    const onTimeRate = totalOrders > 0 ? (onTimeDelivery / totalOrders) * 100 : 0;
    const qualityRate = totalOrders > 0 ? ((totalOrders - qualityIssues) / totalOrders) * 100 : 0;
    const performanceScore = (onTimeRate * 0.7) + (qualityRate * 0.3); // Weighted score

    // Update or create supplier analysis
    return prisma.supplierAnalysis.upsert({
      where: {
        id: `${supplierId}-${tenantId}`,
      },
      update: {
        totalOrders,
        totalAmount,
        onTimeDelivery,
        lateDelivery,
        qualityIssues,
        lastOrder,
        performanceScore,
      },
      create: {
        supplierId,
        supplierName,
        totalOrders,
        totalAmount,
        onTimeDelivery,
        lateDelivery,
        qualityIssues,
        lastOrder,
        performanceScore,
        tenantId,
      },
    });
  }

  /**
   * Get supplier analytics
   */
  async getSupplierAnalytics(tenantId: string, supplierId?: string) {
    if (supplierId) {
      return prisma.supplierAnalysis.findFirst({
        where: {
          supplierId,
          tenantId,
        },
      });
    }

    return prisma.supplierAnalysis.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        performanceScore: 'desc',
      },
    });
  }
}
