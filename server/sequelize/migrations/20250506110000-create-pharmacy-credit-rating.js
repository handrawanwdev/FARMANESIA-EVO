'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('pharmacy_credit_ratings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      pharmacyId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'pharmacies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      overallScore: {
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
      maxLoanAmount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      interestRateMin: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      interestRateMax: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      recommendation: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      lastUpdated: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      nextReviewDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('active', 'pending_review', 'suspended'),
        allowNull: false,
        defaultValue: 'active'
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
    await queryInterface.addIndex('pharmacy_credit_ratings', ['pharmacyId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('pharmacy_credit_ratings');
  }
};
