'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SubscriptionPackages', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      billingCycle: {
        type: Sequelize.ENUM('monthly', 'quarterly', 'annual'),
        defaultValue: 'monthly',
        allowNull: false,
      },
      isPopular: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      maxUsers: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
      maxBranches: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      creditScoreThreshold: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      trialDays: {
        type: Sequelize.INTEGER,
        defaultValue: 14,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SubscriptionPackages');
  }
};
