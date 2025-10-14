import { getServerSession } from 'next-auth';
import { authOptions } from '../../pages/api/auth/[...nextauth]';
const db = require('../../models');

export interface CrossModuleIntegrationService {
  syncEmployeeWithPOS(employeeId: string): Promise<any>;
  syncEmployeeWithFinance(employeeId: string): Promise<any>;
  syncEmployeeWithInventory(employeeId: string): Promise<any>;
  updateEmployeeInAllModules(employeeId: string, updateData: any): Promise<any>;
  getEmployeeModuleUsage(employeeId: string): Promise<any>;
}

class CrossModuleIntegrationServiceImpl implements CrossModuleIntegrationService {
  
  /**
   * Sync employee data with POS module
   */
  async syncEmployeeWithPOS(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId, {
        include: [{ model: db.User, as: 'user' }]
      });

      if (!employee) {
        throw new Error('Employee not found');
      }

      // Update POS-related transactions and receipts
      const posUpdates = [];

      // Update transactions where employee is the cashier
      if (employee.role === 'CASHIER' || employee.role === 'PHARMACIST') {
        const transactions = await db.Transaction.findAll({
          where: { employeeId: employee.id }
        });

        for (const transaction of transactions) {
          await transaction.update({
            employeeName: employee.name,
            employeeRole: employee.role
          });
        }
        posUpdates.push(`Updated ${transactions.length} transactions`);
      }

      // Update receipts created or approved by employee
      const receipts = await db.Receipt.findAll({
        where: {
          [db.Sequelize.Op.or]: [
            { createdBy: employee.id },
            { approvedBy: employee.id }
          ]
        }
      });

      for (const receipt of receipts) {
        const updateData: any = {};
        if (receipt.createdBy === employee.id) {
          updateData.createdByName = employee.name;
        }
        if (receipt.approvedBy === employee.id) {
          updateData.approvedByName = employee.name;
        }
        await receipt.update(updateData);
      }
      posUpdates.push(`Updated ${receipts.length} receipts`);

      return {
        success: true,
        module: 'POS',
        updates: posUpdates,
        employeeName: employee.name
      };
    } catch (error) {
      console.error('POS sync error:', error);
      throw error;
    }
  }

  /**
   * Sync employee data with Finance module
   */
  async syncEmployeeWithFinance(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId);

      if (!employee) {
        throw new Error('Employee not found');
      }

      const financeUpdates = [];

      // Update finance transactions created by employee
      if (db.FinanceTransaction) {
        const financeTransactions = await db.FinanceTransaction.findAll({
          where: { createdBy: employee.id }
        });

        for (const transaction of financeTransactions) {
          await transaction.update({
            createdByName: employee.name,
            createdByRole: employee.role
          });
        }
        financeUpdates.push(`Updated ${financeTransactions.length} finance transactions`);
      }

      // Update expense records if employee is in finance department
      if (employee.department === 'FINANCE' && db.Expense) {
        const expenses = await db.Expense.findAll({
          where: { processedBy: employee.id }
        });

        for (const expense of expenses) {
          await expense.update({
            processedByName: employee.name
          });
        }
        financeUpdates.push(`Updated ${expenses.length} expense records`);
      }

      return {
        success: true,
        module: 'Finance',
        updates: financeUpdates,
        employeeName: employee.name
      };
    } catch (error) {
      console.error('Finance sync error:', error);
      throw error;
    }
  }

  /**
   * Sync employee data with Inventory module
   */
  async syncEmployeeWithInventory(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId);

      if (!employee) {
        throw new Error('Employee not found');
      }

      const inventoryUpdates = [];

      // Update inventory movements created by employee
      if (db.InventoryMovement) {
        const movements = await db.InventoryMovement.findAll({
          where: { createdBy: employee.id }
        });

        for (const movement of movements) {
          await movement.update({
            createdByName: employee.name,
            createdByRole: employee.role
          });
        }
        inventoryUpdates.push(`Updated ${movements.length} inventory movements`);
      }

      // Update stock opname records
      if (db.StockOpname) {
        const stockOpnames = await db.StockOpname.findAll({
          where: { performedBy: employee.id }
        });

        for (const opname of stockOpnames) {
          await opname.update({
            performedByName: employee.name
          });
        }
        inventoryUpdates.push(`Updated ${stockOpnames.length} stock opname records`);
      }

      // Update product management records for inventory managers
      if (employee.role === 'INVENTORY_MANAGER' && db.Product) {
        const products = await db.Product.findAll({
          where: { managedBy: employee.id }
        });

        for (const product of products) {
          await product.update({
            managerName: employee.name
          });
        }
        inventoryUpdates.push(`Updated ${products.length} product management records`);
      }

      return {
        success: true,
        module: 'Inventory',
        updates: inventoryUpdates,
        employeeName: employee.name
      };
    } catch (error) {
      console.error('Inventory sync error:', error);
      throw error;
    }
  }

  /**
   * Update employee data across all modules
   */
  async updateEmployeeInAllModules(employeeId: string, updateData: any): Promise<any> {
    try {
      const results = [];

      // Sync with POS module
      try {
        const posResult = await this.syncEmployeeWithPOS(employeeId);
        results.push(posResult);
      } catch (error) {
        results.push({
          success: false,
          module: 'POS',
          error: error.message
        });
      }

      // Sync with Finance module
      try {
        const financeResult = await this.syncEmployeeWithFinance(employeeId);
        results.push(financeResult);
      } catch (error) {
        results.push({
          success: false,
          module: 'Finance',
          error: error.message
        });
      }

      // Sync with Inventory module
      try {
        const inventoryResult = await this.syncEmployeeWithInventory(employeeId);
        results.push(inventoryResult);
      } catch (error) {
        results.push({
          success: false,
          module: 'Inventory',
          error: error.message
        });
      }

      const successCount = results.filter(r => r.success).length;
      const totalModules = results.length;

      return {
        success: successCount > 0,
        syncedModules: successCount,
        totalModules: totalModules,
        results: results,
        summary: `Successfully synced with ${successCount}/${totalModules} modules`
      };
    } catch (error) {
      console.error('Cross-module sync error:', error);
      throw error;
    }
  }

  /**
   * Get employee usage statistics across modules
   */
  async getEmployeeModuleUsage(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId);

      if (!employee) {
        throw new Error('Employee not found');
      }

      const usage = {
        employee: {
          id: employee.id,
          name: employee.name,
          role: employee.role,
          department: employee.department
        },
        modules: {
          pos: {
            transactions: 0,
            receipts: 0,
            lastActivity: null
          },
          finance: {
            transactions: 0,
            expenses: 0,
            lastActivity: null
          },
          inventory: {
            movements: 0,
            stockOpnames: 0,
            productsManaged: 0,
            lastActivity: null
          }
        }
      };

      // POS module usage
      try {
        const transactions = await db.Transaction.count({
          where: { employeeId: employee.id }
        });
        usage.modules.pos.transactions = transactions;

        const receipts = await db.Receipt.count({
          where: {
            [db.Sequelize.Op.or]: [
              { createdBy: employee.id },
              { approvedBy: employee.id }
            ]
          }
        });
        usage.modules.pos.receipts = receipts;

        const lastPOSActivity = await db.Transaction.findOne({
          where: { employeeId: employee.id },
          order: [['createdAt', 'DESC']]
        });
        usage.modules.pos.lastActivity = lastPOSActivity?.createdAt || null;
      } catch (error) {
        console.warn('POS usage query failed:', error.message);
      }

      // Finance module usage
      try {
        if (db.FinanceTransaction) {
          const financeTransactions = await db.FinanceTransaction.count({
            where: { createdBy: employee.id }
          });
          usage.modules.finance.transactions = financeTransactions;
        }

        if (db.Expense) {
          const expenses = await db.Expense.count({
            where: { processedBy: employee.id }
          });
          usage.modules.finance.expenses = expenses;
        }
      } catch (error) {
        console.warn('Finance usage query failed:', error.message);
      }

      // Inventory module usage
      try {
        if (db.InventoryMovement) {
          const movements = await db.InventoryMovement.count({
            where: { createdBy: employee.id }
          });
          usage.modules.inventory.movements = movements;
        }

        if (db.StockOpname) {
          const stockOpnames = await db.StockOpname.count({
            where: { performedBy: employee.id }
          });
          usage.modules.inventory.stockOpnames = stockOpnames;
        }

        if (db.Product) {
          const productsManaged = await db.Product.count({
            where: { managedBy: employee.id }
          });
          usage.modules.inventory.productsManaged = productsManaged;
        }
      } catch (error) {
        console.warn('Inventory usage query failed:', error.message);
      }

      return usage;
    } catch (error) {
      console.error('Module usage query error:', error);
      throw error;
    }
  }
}

// Singleton instance
const crossModuleIntegrationService = new CrossModuleIntegrationServiceImpl();

export default crossModuleIntegrationService;

// Helper functions for API usage
export async function syncEmployeeWithAllModules(employeeId: string, updateData?: any) {
  return await crossModuleIntegrationService.updateEmployeeInAllModules(employeeId, updateData);
}

export async function getEmployeeModuleUsage(employeeId: string) {
  return await crossModuleIntegrationService.getEmployeeModuleUsage(employeeId);
}

export async function syncEmployeeWithPOS(employeeId: string) {
  return await crossModuleIntegrationService.syncEmployeeWithPOS(employeeId);
}

export async function syncEmployeeWithFinance(employeeId: string) {
  return await crossModuleIntegrationService.syncEmployeeWithFinance(employeeId);
}

export async function syncEmployeeWithInventory(employeeId: string) {
  return await crossModuleIntegrationService.syncEmployeeWithInventory(employeeId);
}
