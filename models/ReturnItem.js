const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ReturnItem extends Model {
    static associate(models) {
      // Relasi dengan Return (jika ada)
      if (models.Return) {
        ReturnItem.belongsTo(models.Return, {
          foreignKey: 'returnId',
          as: 'return',
          constraints: false
        });
      }
      
      // Relasi dengan Product (jika ada)
      if (models.Product) {
        ReturnItem.belongsTo(models.Product, {
          foreignKey: 'productId',
          as: 'product',
          constraints: false
        });
      }
    }
  }
  
  ReturnItem.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    returnId: {
      type: DataTypes.STRING,
      allowNull: false
      // Hapus references untuk menghindari constraint error
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: false
      // Hapus references untuk menghindari constraint error
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: true
    },
    productName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pcs'
    },
    unitPrice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    batchNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: true
    },
    returnType: {
      type: DataTypes.ENUM('supplier', 'damaged', 'expired', 'other'),
      allowNull: false,
      defaultValue: 'supplier'
    },
    status: {
      type: DataTypes.ENUM('pending', 'processed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'ReturnItem',
    tableName: 'return_items',
    timestamps: true
  });
  
  // Hook before create/update untuk mengupdate subtotal
  ReturnItem.beforeSave(async (returnItem) => {
    if (returnItem.changed('quantity') || returnItem.changed('unitPrice')) {
      const quantity = parseInt(returnItem.quantity || 0);
      const unitPrice = parseFloat(returnItem.unitPrice || 0);
      
      returnItem.subtotal = quantity * unitPrice;
    }
  });
  
  return ReturnItem;
};
