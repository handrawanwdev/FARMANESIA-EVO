'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('credit_rating_history', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      creditRatingId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'pharmacy_credit_ratings',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      score: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      grade: {
        type: Sequelize.STRING(2),
        allowNull: false
      },
      riskLevel: {
        type: Sequelize.ENUM('Low', 'Medium', 'High'),
        allowNull: false
      },
      reason: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Add indexes for faster lookups and filtering
    await queryInterface.addIndex('credit_rating_history', ['creditRatingId']);
    await queryInterface.addIndex('credit_rating_history', ['date']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('credit_rating_history');
  }
};
