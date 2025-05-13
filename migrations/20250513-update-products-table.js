'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add new columns to products table
    return queryInterface.sequelize.transaction(async (transaction) => {
      // First check if these columns exist to avoid errors
      const tableInfo = await queryInterface.describeTable('products', { transaction });
      
      const columnsToAdd = {};
      
      // Add categoryColor column if it doesn't exist
      if (!tableInfo.categoryColor) {
        columnsToAdd.categoryColor = {
          type: Sequelize.STRING,
          allowNull: true,
        };
      }
      
      // Add location column if it doesn't exist
      if (!tableInfo.location) {
        columnsToAdd.location = {
          type: Sequelize.STRING,
          allowNull: true,
        };
      }
      
      // Add expiry column if it doesn't exist
      if (!tableInfo.expiry) {
        columnsToAdd.expiry = {
          type: Sequelize.DATE,
          allowNull: true,
        };
      }
      
      // Add supplier column if it doesn't exist
      if (!tableInfo.supplier) {
        columnsToAdd.supplier = {
          type: Sequelize.STRING,
          allowNull: true,
        };
      }
      
      // Add supplierId column if it doesn't exist
      if (!tableInfo.supplierId) {
        columnsToAdd.supplierId = {
          type: Sequelize.UUID,
          allowNull: true,
        };
      }
      
      // Add reorderPoint column if it doesn't exist
      if (!tableInfo.reorderPoint) {
        columnsToAdd.reorderPoint = {
          type: Sequelize.INTEGER,
          allowNull: true,
          defaultValue: 0,
        };
      }
      
      // Add isToling column if it doesn't exist
      if (!tableInfo.isToling) {
        columnsToAdd.isToling = {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        };
      }
      
      // Add composition column if it doesn't exist
      if (!tableInfo.composition) {
        columnsToAdd.composition = {
          type: Sequelize.TEXT,
          allowNull: true,
        };
      }
      
      // Add tenantId column if it doesn't exist
      if (!tableInfo.tenantId) {
        columnsToAdd.tenantId = {
          type: Sequelize.UUID,
          allowNull: true,
        };
      }
      
      // Add deletedAt column if it doesn't exist (for soft deletes)
      if (!tableInfo.deletedAt) {
        columnsToAdd.deletedAt = {
          type: Sequelize.DATE,
          allowNull: true,
        };
      }
      
      // Only add columns if there are any to add
      if (Object.keys(columnsToAdd).length > 0) {
        await queryInterface.addColumns('products', columnsToAdd, { transaction });
      }
      
      // Add indexes for new columns
      const indexesToAdd = [
        {
          name: 'products_supplier_id_index',
          fields: ['supplierId'],
          exists: false
        },
        {
          name: 'products_tenant_id_index',
          fields: ['tenantId'],
          exists: false
        },
        {
          name: 'products_is_toling_index',
          fields: ['isToling'],
          exists: false
        }
      ];
      
      // Check each index and add if it doesn't exist
      for (const index of indexesToAdd) {
        try {
          await queryInterface.addIndex('products', index.fields, {
            name: index.name,
            transaction
          });
        } catch (err) {
          // If index already exists, continue
          if (!err.message.includes('already exists')) {
            throw err;
          }
        }
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove columns in reverse order if needed to roll back
    return queryInterface.sequelize.transaction(async (transaction) => {
      // First check if these columns exist to avoid errors
      const tableInfo = await queryInterface.describeTable('products', { transaction });
      
      // Remove indexes
      const indexesToRemove = [
        'products_supplier_id_index',
        'products_tenant_id_index',
        'products_is_toling_index'
      ];
      
      for (const indexName of indexesToRemove) {
        try {
          await queryInterface.removeIndex('products', indexName, { transaction });
        } catch (err) {
          // If index doesn't exist, continue
          if (!err.message.includes('does not exist')) {
            throw err;
          }
        }
      }
      
      // Columns to remove
      const columnsToRemove = [
        'categoryColor', 
        'location', 
        'expiry', 
        'supplier', 
        'supplierId',
        'reorderPoint', 
        'isToling', 
        'composition', 
        'tenantId',
        'deletedAt'
      ];
      
      // Filter to only include columns that exist
      const existingColumns = columnsToRemove.filter(column => !!tableInfo[column]);
      
      // Remove columns if there are any to remove
      if (existingColumns.length > 0) {
        await queryInterface.removeColumns('products', existingColumns, { transaction });
      }
    });
  }
};
