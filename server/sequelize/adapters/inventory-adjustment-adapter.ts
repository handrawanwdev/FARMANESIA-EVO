import { Sequelize, QueryTypes } from 'sequelize';
import { createLogger } from '../../../lib/logger-factory';

const logger = createLogger('inventory-adjustment-adapter');

// Types for adjustment data
export interface AdjustmentItem {
  id?: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  newStock: number;
  adjustmentQuantity: number;
  adjustmentType: "increase" | "decrease";
  reason: string;
  notes?: string;
}

export interface AdjustmentRequest {
  adjustmentNumber?: string;
  date: string;
  adjustedBy: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
  items: AdjustmentItem[];
}

export interface AdjustmentResponse {
  id: string;
  adjustmentNumber: string;
  date: string;
  adjustedBy: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
  totalItems: number;
  items: AdjustmentItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AdjustmentFilters {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  adjustmentType?: string;
  startDate?: string;
  endDate?: string;
}

export class InventoryAdjustmentAdapter {
  private sequelize: Sequelize;
  private childLogger: any;

  constructor(sequelize: Sequelize) {
    this.sequelize = sequelize;
    this.childLogger = logger.child({ adapter: 'InventoryAdjustmentAdapter' });
  }

  async getAdjustments(filters: AdjustmentFilters): Promise<{
    adjustments: AdjustmentResponse[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const operationLogger = this.childLogger.child({ operation: 'getAdjustments', filters });
    
    try {
      operationLogger.info('Starting adjustment query with filters');

      const offset = (filters.page - 1) * filters.limit;
      
      // Build WHERE conditions
      let whereConditions = ['1=1'];
      const replacements: any = {
        limit: filters.limit,
        offset: offset
      };

      // Search filter
      if (filters.search) {
        whereConditions.push(`(
          adj.adjustment_number ILIKE :search OR 
          adj.adjusted_by ILIKE :search OR
          adj.notes ILIKE :search
        )`);
        replacements.search = `%${filters.search}%`;
      }

      // Status filter
      if (filters.status) {
        whereConditions.push('adj.status = :status');
        replacements.status = filters.status;
      }

      // Date range filter
      if (filters.startDate && filters.endDate) {
        whereConditions.push('adj.date BETWEEN :startDate AND :endDate');
        replacements.startDate = filters.startDate;
        replacements.endDate = filters.endDate;
      } else if (filters.startDate) {
        whereConditions.push('adj.date >= :startDate');
        replacements.startDate = filters.startDate;
      } else if (filters.endDate) {
        whereConditions.push('adj.date <= :endDate');
        replacements.endDate = filters.endDate;
      }

      const whereClause = whereConditions.join(' AND ');

      // Get total count
      const countQuery = `
        SELECT COUNT(DISTINCT adj.id) as total
        FROM inventory_adjustments adj
        WHERE ${whereClause}
      `;

      const countResult = await this.sequelize.query(countQuery, {
        type: QueryTypes.SELECT,
        replacements
      });

      const total = parseInt((countResult[0] as any).total);

      // Get adjustments with items
      const adjustmentsQuery = `
        SELECT 
          adj.id,
          adj.adjustment_number,
          adj.date,
          adj.adjusted_by,
          adj.approved_by,
          adj.status,
          adj.notes,
          adj.created_at,
          adj.updated_at,
          COUNT(ai.id) as total_items,
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', ai.id,
              'productId', ai.product_id,
              'productName', ai.product_name,
              'sku', ai.sku,
              'currentStock', ai.current_stock,
              'newStock', ai.new_stock,
              'adjustmentQuantity', ai.adjustment_quantity,
              'adjustmentType', ai.adjustment_type,
              'reason', ai.reason,
              'notes', ai.notes
            )
          ) as items
        FROM inventory_adjustments adj
        LEFT JOIN adjustment_items ai ON adj.id = ai.adjustment_id
        WHERE ${whereClause}
        GROUP BY adj.id, adj.adjustment_number, adj.date, adj.adjusted_by, 
                 adj.approved_by, adj.status, adj.notes, adj.created_at, adj.updated_at
        ORDER BY adj.created_at DESC
        LIMIT :limit OFFSET :offset
      `;

      const adjustments = await this.sequelize.query(adjustmentsQuery, {
        type: QueryTypes.SELECT,
        replacements
      });

      const formattedAdjustments: AdjustmentResponse[] = (adjustments as any[]).map(adj => ({
        id: adj.id,
        adjustmentNumber: adj.adjustment_number,
        date: adj.date,
        adjustedBy: adj.adjusted_by,
        approvedBy: adj.approved_by,
        status: adj.status,
        notes: adj.notes,
        totalItems: parseInt(adj.total_items),
        items: adj.items || [],
        createdAt: adj.created_at,
        updatedAt: adj.updated_at
      }));

      const totalPages = Math.ceil(total / filters.limit);

      operationLogger.info('Successfully fetched adjustments', { 
        count: formattedAdjustments.length,
        total,
        totalPages 
      });

      return {
        adjustments: formattedAdjustments,
        pagination: {
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages
        }
      };

    } catch (error) {
      operationLogger.error('Error fetching adjustments', { error: (error as Error).message });
      throw error;
    }
  }

  async createAdjustment(data: AdjustmentRequest): Promise<AdjustmentResponse> {
    const operationLogger = this.childLogger.child({ operation: 'createAdjustment' });
    
    try {
      operationLogger.info('Starting adjustment creation', { 
        itemsCount: data.items.length,
        adjustedBy: data.adjustedBy 
      });

      // Start transaction
      const transaction = await this.sequelize.transaction();

      try {
        // Generate adjustment number if not provided
        const adjustmentNumber = data.adjustmentNumber || `ADJ-${Date.now()}`;

        // Create adjustment record
        const adjustmentQuery = `
          INSERT INTO inventory_adjustments (
            adjustment_number, date, adjusted_by, approved_by, status, notes, created_at, updated_at
          ) VALUES (
            :adjustmentNumber, :date, :adjustedBy, :approvedBy, :status, :notes, NOW(), NOW()
          ) RETURNING id, created_at, updated_at
        `;

        const adjustmentResult = await this.sequelize.query(adjustmentQuery, {
          type: QueryTypes.SELECT,
          replacements: {
            adjustmentNumber,
            date: data.date,
            adjustedBy: data.adjustedBy,
            approvedBy: data.approvedBy || null,
            status: data.status,
            notes: data.notes || null
          },
          transaction
        });

        const adjustmentId = (adjustmentResult[0] as any).id;
        const createdAt = (adjustmentResult[0] as any).created_at;
        const updatedAt = (adjustmentResult[0] as any).updated_at;

        // Create adjustment items and update stock
        const processedItems: AdjustmentItem[] = [];

        for (const item of data.items) {
          // Insert adjustment item
          const itemQuery = `
            INSERT INTO adjustment_items (
              adjustment_id, product_id, product_name, sku, current_stock, 
              new_stock, adjustment_quantity, adjustment_type, reason, notes
            ) VALUES (
              :adjustmentId, :productId, :productName, :sku, :currentStock,
              :newStock, :adjustmentQuantity, :adjustmentType, :reason, :notes
            ) RETURNING id
          `;

          const itemResult = await this.sequelize.query(itemQuery, {
            type: QueryTypes.SELECT,
            replacements: {
              adjustmentId,
              productId: item.productId,
              productName: item.productName,
              sku: item.sku,
              currentStock: item.currentStock,
              newStock: item.newStock,
              adjustmentQuantity: item.adjustmentQuantity,
              adjustmentType: item.adjustmentType,
              reason: item.reason,
              notes: item.notes || null
            },
            transaction
          });

          const itemId = (itemResult[0] as any).id;

          // Update product stock if status is approved
          if (data.status === 'approved') {
            const updateStockQuery = `
              UPDATE products 
              SET stock_qty = :newStock, updated_at = NOW()
              WHERE id = :productId
            `;

            await this.sequelize.query(updateStockQuery, {
              type: QueryTypes.UPDATE,
              replacements: {
                newStock: item.newStock,
                productId: item.productId
              },
              transaction
            });

            // Create stock movement record
            const movementQuery = `
              INSERT INTO stock_movements (
                product_id, type, quantity, notes, reference_id, remaining_qty, created_at
              ) VALUES (
                :productId, 'adjustment', :quantity, :notes, :referenceId, :remainingQty, NOW()
              )
            `;

            await this.sequelize.query(movementQuery, {
              type: QueryTypes.INSERT,
              replacements: {
                productId: item.productId,
                quantity: item.adjustmentQuantity,
                notes: `Adjustment: ${item.reason}`,
                referenceId: adjustmentNumber,
                remainingQty: item.newStock
              },
              transaction
            });
          }

          processedItems.push({
            ...item,
            id: itemId
          });
        }

        // Commit transaction
        await transaction.commit();

        operationLogger.info('Successfully created adjustment', { 
          adjustmentId,
          adjustmentNumber,
          itemsProcessed: processedItems.length 
        });

        return {
          id: adjustmentId,
          adjustmentNumber,
          date: data.date,
          adjustedBy: data.adjustedBy,
          approvedBy: data.approvedBy,
          status: data.status,
          notes: data.notes,
          totalItems: processedItems.length,
          items: processedItems,
          createdAt,
          updatedAt
        };

      } catch (error) {
        await transaction.rollback();
        throw error;
      }

    } catch (error) {
      operationLogger.error('Error creating adjustment', { error: (error as Error).message });
      throw error;
    }
  }

  async getAdjustmentById(id: string): Promise<AdjustmentResponse | null> {
    const operationLogger = this.childLogger.child({ operation: 'getAdjustmentById', id });
    
    try {
      operationLogger.info('Fetching adjustment by ID');

      const query = `
        SELECT 
          adj.id,
          adj.adjustment_number,
          adj.date,
          adj.adjusted_by,
          adj.approved_by,
          adj.status,
          adj.notes,
          adj.created_at,
          adj.updated_at,
          COUNT(ai.id) as total_items,
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', ai.id,
              'productId', ai.product_id,
              'productName', ai.product_name,
              'sku', ai.sku,
              'currentStock', ai.current_stock,
              'newStock', ai.new_stock,
              'adjustmentQuantity', ai.adjustment_quantity,
              'adjustmentType', ai.adjustment_type,
              'reason', ai.reason,
              'notes', ai.notes
            )
          ) as items
        FROM inventory_adjustments adj
        LEFT JOIN adjustment_items ai ON adj.id = ai.adjustment_id
        WHERE adj.id = :id
        GROUP BY adj.id, adj.adjustment_number, adj.date, adj.adjusted_by, 
                 adj.approved_by, adj.status, adj.notes, adj.created_at, adj.updated_at
      `;

      const result = await this.sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements: { id }
      });

      if (!result.length) {
        operationLogger.warn('Adjustment not found');
        return null;
      }

      const adj = result[0] as any;

      operationLogger.info('Successfully fetched adjustment');

      return {
        id: adj.id,
        adjustmentNumber: adj.adjustment_number,
        date: adj.date,
        adjustedBy: adj.adjusted_by,
        approvedBy: adj.approved_by,
        status: adj.status,
        notes: adj.notes,
        totalItems: parseInt(adj.total_items),
        items: adj.items || [],
        createdAt: adj.created_at,
        updatedAt: adj.updated_at
      };

    } catch (error) {
      operationLogger.error('Error fetching adjustment by ID', { error: (error as Error).message });
      throw error;
    }
  }

  async updateAdjustmentStatus(id: string, status: 'approved' | 'rejected', approvedBy?: string): Promise<boolean> {
    const operationLogger = this.childLogger.child({ operation: 'updateAdjustmentStatus', id, status });
    
    try {
      operationLogger.info('Updating adjustment status');

      const transaction = await this.sequelize.transaction();

      try {
        // Update adjustment status
        const updateQuery = `
          UPDATE inventory_adjustments 
          SET status = :status, approved_by = :approvedBy, updated_at = NOW()
          WHERE id = :id
        `;

        await this.sequelize.query(updateQuery, {
          type: QueryTypes.UPDATE,
          replacements: {
            id,
            status,
            approvedBy: approvedBy || null
          },
          transaction
        });

        // If approved, apply stock changes
        if (status === 'approved') {
          // Get adjustment items
          const itemsQuery = `
            SELECT product_id, new_stock, adjustment_quantity, reason
            FROM adjustment_items
            WHERE adjustment_id = :id
          `;

          const items = await this.sequelize.query(itemsQuery, {
            type: QueryTypes.SELECT,
            replacements: { id },
            transaction
          });

          // Update stock for each item
          for (const item of items as any[]) {
            const updateStockQuery = `
              UPDATE products 
              SET stock_qty = :newStock, updated_at = NOW()
              WHERE id = :productId
            `;

            await this.sequelize.query(updateStockQuery, {
              type: QueryTypes.UPDATE,
              replacements: {
                newStock: item.new_stock,
                productId: item.product_id
              },
              transaction
            });

            // Create stock movement record
            const movementQuery = `
              INSERT INTO stock_movements (
                product_id, type, quantity, notes, reference_id, remaining_qty, created_at
              ) VALUES (
                :productId, 'adjustment', :quantity, :notes, :referenceId, :remainingQty, NOW()
              )
            `;

            await this.sequelize.query(movementQuery, {
              type: QueryTypes.INSERT,
              replacements: {
                productId: item.product_id,
                quantity: item.adjustment_quantity,
                notes: `Adjustment approved: ${item.reason}`,
                referenceId: `ADJ-${id}`,
                remainingQty: item.new_stock
              },
              transaction
            });
          }
        }

        await transaction.commit();

        operationLogger.info('Successfully updated adjustment status');
        return true;

      } catch (error) {
        await transaction.rollback();
        throw error;
      }

    } catch (error) {
      operationLogger.error('Error updating adjustment status', { error: (error as Error).message });
      throw error;
    }
  }
}

export default InventoryAdjustmentAdapter;
