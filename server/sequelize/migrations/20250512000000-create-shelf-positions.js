'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('shelf_positions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      code: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      shelf_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      level: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
      section: {
        type: Sequelize.STRING,
      },
      capacity: {
        type: Sequelize.INTEGER,
        defaultValue: 100,
      },
      current_occupancy: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      product_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      description: {
        type: Sequelize.TEXT,
      },
      tenant_id: {
        type: Sequelize.STRING,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      }
    });

    // Tambahkan indeks untuk pencarian yang efisien
    await queryInterface.addIndex('shelf_positions', ['code'], {
      unique: true,
      name: 'shelf_positions_code_idx'
    });
    
    await queryInterface.addIndex('shelf_positions', ['shelf_name'], {
      name: 'shelf_positions_name_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('shelf_positions');
  }
};
