'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('products', 'shelf_position_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'shelf_positions',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    // Membuat indeks untuk optimasi pencarian produk berdasarkan rak
    await queryInterface.addIndex('products', ['shelf_position_id'], {
      name: 'products_shelf_position_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('products', 'products_shelf_position_idx');
    await queryInterface.removeColumn('products', 'shelf_position_id');
  }
};
