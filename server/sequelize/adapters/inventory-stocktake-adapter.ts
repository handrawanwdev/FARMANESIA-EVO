import { Sequelize, Op, Transaction } from 'sequelize';
import logger from '@/lib/logger';
import { mockStocktakeSessions } from '@/data/mockup/stocktake-data';
import { StocktakeItem, StocktakeSession } from '@/modules/inventory/services/stocktake-service';

/**
 * Inventory Stocktake Adapter for Sequelize
 * Handles all database operations related to stocktake
 */
export class InventoryStocktakeAdapter {
  private sequelize: Sequelize;
  private timeout: number = 15000; // 15 seconds timeout

  constructor(sequelize: Sequelize) {
    this.sequelize = sequelize;
  }

  /**
   * Get all available stocktake locations
   */
  async getLocations(): Promise<Record<string, string>> {
    try {
      const [results] = await Promise.race([
        this.sequelize.query(`
          SELECT id, name
          FROM inventory_locations
          WHERE active = true
          ORDER BY name ASC
        `),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error('Database timeout when fetching stocktake locations')), this.timeout)
        )
      ]);

      // Convert array of results to id->name map
      return results.reduce((acc: Record<string, string>, item: any) => {
        acc[item.id] = item.name;
        return acc;
      }, {});
    } catch (error) {
      logger.error('Error fetching stocktake locations from database:', error);
      throw error;
    }
  }

  /**
   * Get shelves for a specific location
   */
  async getShelves(locationId: string): Promise<Array<{id: string, name: string}>> {
    try {
      const [results] = await Promise.race([
        this.sequelize.query(`
          SELECT id, name
          FROM inventory_shelves
          WHERE location_id = :locationId
          AND active = true
          ORDER BY name ASC
        `, {
          replacements: { locationId }
        }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error(`Database timeout when fetching shelves for location ${locationId}`)), this.timeout)
        )
      ]);

      return results.map((item: any) => ({
        id: item.id,
        name: item.name
      }));
    } catch (error) {
      logger.error(`Error fetching shelves for location ${locationId} from database:`, error);
      throw error;
    }
  }

  /**
   * Get products for a specific shelf
   */
  async getProducts(shelfId: string): Promise<Array<StocktakeItem>> {
    try {
      const [results] = await Promise.race([
        this.sequelize.query(`
          SELECT 
            p.id, 
            p.name, 
            p.sku,
            p.batch_number,
            s.quantity as expected_quantity,
            s.shelf_id,
            l.name as location_name,
            p.unit_of_measure
          FROM inventory_products p
          JOIN inventory_stock s ON p.id = s.product_id
          JOIN inventory_shelves sh ON s.shelf_id = sh.id
          JOIN inventory_locations l ON sh.location_id = l.id
          WHERE s.shelf_id = :shelfId
          AND p.active = true
          ORDER BY p.name ASC
        `, {
          replacements: { shelfId }
        }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error(`Database timeout when fetching products for shelf ${shelfId}`)), this.timeout)
        )
      ]);

      return results.map((item: any) => ({
        id: item.id,
        name: item.name,
        sku: item.sku,
        batchNumber: item.batch_number,
        expectedQuantity: item.expected_quantity,
        actualQuantity: item.expected_quantity, // Start with same value
        variance: 0,
        notes: '',
        shelfId: item.shelf_id,
        locationName: item.location_name,
        unitOfMeasure: item.unit_of_measure
      }));
    } catch (error) {
      logger.error(`Error fetching products for shelf ${shelfId} from database:`, error);
      throw error;
    }
  }

  /**
   * Get stocktake history
   */
  async getHistory(): Promise<Array<StocktakeSession>> {
    try {
      const [results] = await Promise.race([
        this.sequelize.query(`
          SELECT 
            s.id, 
            s.date, 
            l.name as location,
            u.full_name as stocktake_by,
            a.full_name as approved_by,
            s.total_items,
            s.items_with_variance,
            s.status,
            s.attachment_url,
            s.notes
          FROM inventory_stocktake_sessions s
          JOIN inventory_locations l ON s.location_id = l.id
          JOIN users u ON s.stocktake_by = u.id
          LEFT JOIN users a ON s.approved_by = a.id
          ORDER BY s.date DESC
        `),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error('Database timeout when fetching stocktake history')), this.timeout)
        )
      ]);

      return results.map((item: any) => ({
        id: item.id,
        date: new Date(item.date),
        location: item.location,
        stocktakeBy: item.stocktake_by,
        approvedBy: item.approved_by,
        totalItems: item.total_items,
        itemsWithVariance: item.items_with_variance,
        status: item.status,
        attachmentUrl: item.attachment_url,
        notes: item.notes,
        items: [] // Items are loaded separately
      }));
    } catch (error) {
      logger.error('Error fetching stocktake history from database:', error);
      throw error;
    }
  }

  /**
   * Get stocktake history details by ID
   */
  async getHistoryDetail(id: string): Promise<StocktakeSession> {
    try {
      // Get session details
      const [sessionResults] = await Promise.race([
        this.sequelize.query(`
          SELECT 
            s.id, 
            s.date, 
            l.name as location,
            u.full_name as stocktake_by,
            a.full_name as approved_by,
            s.total_items,
            s.items_with_variance,
            s.status,
            s.attachment_url,
            s.notes
          FROM inventory_stocktake_sessions s
          JOIN inventory_locations l ON s.location_id = l.id
          JOIN users u ON s.stocktake_by = u.id
          LEFT JOIN users a ON s.approved_by = a.id
          WHERE s.id = :id
        `, {
          replacements: { id }
        }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error(`Database timeout when fetching stocktake session ${id}`)), this.timeout)
        )
      ]);

      if (sessionResults.length === 0) {
        throw new Error(`Stocktake session with ID ${id} not found`);
      }

      const session = sessionResults[0];

      // Get session items
      const [itemResults] = await Promise.race([
        this.sequelize.query(`
          SELECT 
            i.product_id as id,
            p.name,
            p.sku,
            p.batch_number,
            i.expected_quantity,
            i.actual_quantity,
            i.variance,
            i.notes,
            i.shelf_id as shelfId,
            l.name as location_name,
            p.unit_of_measure
          FROM inventory_stocktake_items i
          JOIN inventory_products p ON i.product_id = p.id
          JOIN inventory_shelves s ON i.shelf_id = s.id
          JOIN inventory_locations l ON s.location_id = l.id
          WHERE i.session_id = :id
        `, {
          replacements: { id }
        }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error(`Database timeout when fetching stocktake items for session ${id}`)), this.timeout)
        )
      ]);

      // Map items
      const items = itemResults.map((item: any) => ({
        id: item.id,
        name: item.name,
        sku: item.sku,
        batchNumber: item.batch_number,
        expectedQuantity: item.expected_quantity,
        actualQuantity: item.actual_quantity,
        variance: item.variance,
        notes: item.notes || '',
        shelfId: item.shelfId,
        locationName: item.location_name,
        unitOfMeasure: item.unit_of_measure
      }));

      // Return complete session
      return {
        id: session.id,
        date: new Date(session.date),
        location: session.location,
        stocktakeBy: session.stocktake_by,
        approvedBy: session.approved_by,
        totalItems: session.total_items,
        itemsWithVariance: session.items_with_variance,
        status: session.status,
        attachmentUrl: session.attachment_url,
        notes: session.notes,
        items
      };
    } catch (error) {
      logger.error(`Error fetching stocktake history detail for ID ${id} from database:`, error);
      throw error;
    }
  }

  /**
   * Save a new stocktake session
   */
  async saveSession(session: StocktakeSession): Promise<{id: string}> {
    let transaction: Transaction | null = null;
    
    try {
      // Start transaction
      transaction = await this.sequelize.transaction();

      // Get location ID from location name
      const [locationResults] = await this.sequelize.query(`
        SELECT id FROM inventory_locations WHERE name = :name
      `, {
        replacements: { name: session.location },
        transaction
      });

      if (locationResults.length === 0) {
        throw new Error(`Location '${session.location}' not found`);
      }

      const locationId = locationResults[0].id;

      // Get user ID from name
      const [userResults] = await this.sequelize.query(`
        SELECT id FROM users WHERE full_name = :name
      `, {
        replacements: { name: session.stocktakeBy },
        transaction
      });

      if (userResults.length === 0) {
        throw new Error(`User '${session.stocktakeBy}' not found`);
      }

      const userId = userResults[0].id;

      // Create session
      const [sessionResults] = await this.sequelize.query(`
        INSERT INTO inventory_stocktake_sessions (
          date, 
          location_id, 
          stocktake_by, 
          status, 
          total_items, 
          items_with_variance,
          notes
        ) VALUES (
          :date,
          :locationId,
          :stocktakeBy,
          :status,
          :totalItems,
          :itemsWithVariance,
          :notes
        ) RETURNING id
      `, {
        replacements: {
          date: session.date,
          locationId,
          stocktakeBy: userId,
          status: session.status,
          totalItems: session.items?.length || 0,
          itemsWithVariance: session.items?.filter(i => i.variance !== 0).length || 0,
          notes: session.notes || null
        },
        transaction
      });

      const sessionId = sessionResults[0].id;

      // Insert items if available
      if (session.items && session.items.length > 0) {
        const itemValues = session.items.map(item => `(
          '${sessionId}',
          '${item.id}',
          '${item.shelfId}',
          ${item.expectedQuantity},
          ${item.actualQuantity},
          ${item.variance},
          ${item.notes ? `'${item.notes}'` : 'NULL'}
        )`).join(',');

        await this.sequelize.query(`
          INSERT INTO inventory_stocktake_items (
            session_id,
            product_id,
            shelf_id,
            expected_quantity,
            actual_quantity,
            variance,
            notes
          ) VALUES ${itemValues}
        `, { transaction });

        // Update inventory quantities for items with variance
        const itemsWithVariance = session.items.filter(item => item.variance !== 0);
        
        if (itemsWithVariance.length > 0) {
          for (const item of itemsWithVariance) {
            await this.sequelize.query(`
              UPDATE inventory_stock
              SET 
                quantity = :actualQuantity,
                last_updated = NOW(),
                last_updated_by = :userId,
                last_updated_reason = 'Stock take adjustment'
              WHERE 
                product_id = :productId
                AND shelf_id = :shelfId
            `, {
              replacements: {
                actualQuantity: item.actualQuantity,
                userId,
                productId: item.id,
                shelfId: item.shelfId
              },
              transaction
            });
          }
        }
      }

      // Commit transaction
      await transaction.commit();
      
      return { id: sessionId };
    } catch (error) {
      // Rollback transaction on error
      if (transaction) await transaction.rollback();
      
      logger.error('Error saving stocktake session to database:', error);
      throw error;
    }
  }

  /**
   * Update stocktake status
   */
  async updateStatus(
    id: string,
    status: 'completed' | 'investigation' | 'pending' | 'cancelled',
    notes?: string,
    approvedBy?: string
  ): Promise<boolean> {
    try {
      let query = `
        UPDATE inventory_stocktake_sessions
        SET status = :status
      `;
      
      const replacements: any = { id, status };
      
      if (notes) {
        query += `, notes = :notes`;
        replacements.notes = notes;
      }
      
      if (approvedBy && status === 'completed') {
        // Get approved by user ID
        const [userResults] = await this.sequelize.query(`
          SELECT id FROM users WHERE full_name = :name
        `, {
          replacements: { name: approvedBy }
        });
  
        if (userResults.length > 0) {
          const approverId = userResults[0].id;
          query += `, approved_by = :approverId`;
          replacements.approverId = approverId;
        }
      }
      
      query += ` WHERE id = :id`;
      
      const [result] = await Promise.race([
        this.sequelize.query(query, { replacements }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error(`Database timeout when updating stocktake status for ${id}`)), this.timeout)
        )
      ]);
      
      return result[1] > 0; // Check if any rows were affected
    } catch (error) {
      logger.error(`Error updating stocktake status for ID ${id} in database:`, error);
      throw error;
    }
  }
  
  /**
   * Fallback to mock data
   */
  getMockStocktakeHistory(): Array<StocktakeSession> {
    return mockStocktakeSessions;
  }
  
  getMockLocations(): Record<string, string> {
    return {
      'gudang-utama': 'Gudang Utama',
      'rak-display': 'Rak Display',
      'area-depan': 'Area Depan',
      'gudang-samping': 'Gudang Samping'
    };
  }
}
