const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Return extends Model {
    static associate(models) {
      // Relasi dengan ReturnItem (jika ada)
      if (models.ReturnItem) {
        Return.hasMany(models.ReturnItem, {
          foreignKey: 'returnId',
          as: 'items'
        });
      }
      
      // Relasi dengan Document (jika ada)
      if (models.Document) {
        Return.hasMany(models.Document, {
          foreignKey: 'returnId',
          as: 'documents'
        });
      }
      
      // Relasi dengan Receipt (jika ada)
      if (models.Receipt) {
        Return.belongsTo(models.Receipt, {
          foreignKey: 'receiptId',
          as: 'receipt',
          constraints: false
        });
      }
      
      // Relasi dengan User (jika ada)
      if (models.User) {
        Return.belongsTo(models.User, {
          foreignKey: 'createdBy',
          as: 'creator',
          constraints: false
        });
      }
      
      // Relasi dengan Supplier (jika ada)
      if (models.Supplier) {
        Return.belongsTo(models.Supplier, {
          foreignKey: 'supplierId',
          as: 'supplier',
          constraints: false
        });
      }
    }
  }
  
  Return.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    returnNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    receiptId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    receiptNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    returnDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    returnType: {
      type: DataTypes.ENUM('supplier', 'damaged', 'expired', 'other'),
      allowNull: false,
      defaultValue: 'supplier'
    },
    supplierId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    supplierName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'submitted', 'processed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'draft'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    taxRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 11
    },
    taxIncluded: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    discountAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    total: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    financeStatus: {
      type: DataTypes.ENUM('pending', 'processed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    },
    inventoryStatus: {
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
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Return',
    tableName: 'returns',
    timestamps: true,
    paranoid: true // Soft delete
  });
  
  // Hook before create/update untuk mengupdate total
  Return.beforeSave(async (returnModel) => {
    if (returnModel.changed('subtotal') || returnModel.changed('taxRate') || returnModel.changed('taxIncluded') || returnModel.changed('discountAmount')) {
      let subtotal = parseFloat(returnModel.subtotal || 0);
      let taxRate = parseFloat(returnModel.taxRate || 0);
      let taxAmount = 0;
      let discountAmount = parseFloat(returnModel.discountAmount || 0);
      
      // Kalkulasi pajak
      if (returnModel.taxIncluded) {
        // Jika sudah termasuk pajak, kita hitung mundur
        taxAmount = subtotal * (taxRate / (100 + taxRate));
      } else {
        // Jika belum termasuk pajak
        taxAmount = subtotal * (taxRate / 100);
      }
      
      // Set nilai pajak
      returnModel.taxAmount = taxAmount;
      
      // Hitung total
      if (returnModel.taxIncluded) {
        returnModel.total = subtotal - discountAmount;
      } else {
        returnModel.total = subtotal + taxAmount - discountAmount;
      }
    }
  });
  
  return Return;
};
