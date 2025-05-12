'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('price_groups', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      margin_percentage: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      description: {
        type: Sequelize.TEXT,
      },
      product_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      tenant_id: {
        type: Sequelize.STRING,
        defaultValue: 'default-tenant',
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
    await queryInterface.addIndex('price_groups', ['name'], {
      name: 'price_groups_name_idx'
    });
    
    await queryInterface.addIndex('price_groups', ['tenant_id'], {
      name: 'price_groups_tenant_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('price_groups');
  }
};
