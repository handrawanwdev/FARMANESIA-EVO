'use strict';

module.exports = (sequelize, DataTypes) => {
  const TransactionCategory = sequelize.define('TransactionCategory', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE'),
      allowNull: false
    },
    color: {
      type: DataTypes.STRING(7), // Hex color code
      defaultValue: '#6B7280'
    },
    icon: {
      type: DataTypes.STRING(50)
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    parentId: {
      type: DataTypes.UUID,
      references: {
        model: 'transaction_categories',
        key: 'id'
      }
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    updatedBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    deletedAt: {
      type: DataTypes.DATE
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'transaction_categories',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['tenantId']
      },
      {
        fields: ['type']
      },
      {
        fields: ['isActive']
      },
      {
        fields: ['parentId']
      },
      {
        fields: ['sortOrder']
      }
    ]
  });

  TransactionCategory.associate = (models) => {
    // Self-referencing association for parent-child categories
    TransactionCategory.belongsTo(models.TransactionCategory, {
      foreignKey: 'parentId',
      as: 'parent'
    });

    TransactionCategory.hasMany(models.TransactionCategory, {
      foreignKey: 'parentId',
      as: 'children'
    });

    // Relasi dengan Partner (tenant)
    TransactionCategory.belongsTo(models.Partner, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan User (creator)
    TransactionCategory.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'creator'
    });

    // Relasi dengan User (updater)
    TransactionCategory.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updater'
    });

    // Relasi dengan FinanceTransaction
    TransactionCategory.hasMany(models.FinanceTransaction, {
      foreignKey: 'categoryId',
      as: 'transactions'
    });
  };

  return TransactionCategory;
};
