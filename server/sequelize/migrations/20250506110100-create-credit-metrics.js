'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('credit_metrics', {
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
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      value: {
        type: Sequelize.STRING,
        allowNull: false
      },
      numericValue: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      score: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      maxScore: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      trend: {
        type: Sequelize.ENUM('up', 'down', 'stable'),
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('excellent', 'good', 'fair', 'poor', 'critical'),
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

    // Add index for faster lookups
    await queryInterface.addIndex('credit_metrics', ['creditRatingId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('credit_metrics');
  }
};
