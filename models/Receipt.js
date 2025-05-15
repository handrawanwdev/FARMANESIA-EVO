const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Receipt extends Model {
    static associate(models) {
      // Relasi dengan ReceiptItem (jika ada)
      if (models.ReceiptItem) {
        Receipt.hasMany(models.ReceiptItem, {
          foreignKey: 'receiptId',
          as: 'items'
        });
      }
      
      // Relasi dengan Document (jika ada)
      if (models.Document) {
        Receipt.hasMany(models.Document, {
          foreignKey: 'receiptId',
          as: 'documents'
        });
      }
      
      // Relasi dengan PurchaseOrder (jika ada)
      if (models.PurchaseOrder) {
        Receipt.belongsTo(models.PurchaseOrder, {
          foreignKey: 'purchaseOrderId',
          as: 'purchaseOrder',
          // Hindari definisi constraint untuk mengatasi masalah tipe data
          constraints: false
        });
      }
      
      // Relasi dengan User (jika ada)
      if (models.User) {
        // User yang membuat penerimaan
        Receipt.belongsTo(models.User, {
          foreignKey: 'createdBy',
          as: 'creator',
          constraints: false
        });
        
        // User yang menyetujui penerimaan
        Receipt.belongsTo(models.User, {
          foreignKey: 'approvedBy',
          as: 'approver',
          constraints: false
        });
      }
      
      // Relasi dengan Supplier (jika ada)
      if (models.Supplier) {
        Receipt.belongsTo(models.Supplier, {
          foreignKey: 'supplierId',
          as: 'supplier',
          constraints: false
        });
      }
      
      // Relasi dengan Return (jika ada)
      if (models.Return) {
        Receipt.hasMany(models.Return, {
          foreignKey: 'receiptId',
          as: 'returns'
        });
      }
    }
  }
  
  Receipt.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    receiptNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    purchaseOrderId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    poNumber: {
      type: DataTypes.STRING,
      allowNull: true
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
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'pending', 'complete', 'cancelled'),
      allowNull: false,
      defaultValue: 'draft'
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    tax: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    discount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    shippingCost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    total: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    approvedBy: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    financeStatus: {
      type: DataTypes.ENUM('pending', 'partial', 'paid', 'overdue', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    },
    branchId: {
      type: DataTypes.STRING,
      allowNull: true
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
    modelName: 'Receipt',
    tableName: 'receipts',
    timestamps: true,
    paranoid: true // Soft delete
  });
  
  // Hook before create/update untuk menghitung total
  Receipt.beforeSave(async (receipt) => {
    if (receipt.changed('subtotal') || receipt.changed('tax') || receipt.changed('discount') || receipt.changed('shippingCost')) {
      receipt.total = parseFloat(receipt.subtotal || 0) + 
                      parseFloat(receipt.tax || 0) - 
                      parseFloat(receipt.discount || 0) + 
                      parseFloat(receipt.shippingCost || 0);
    }
  });
  
  return Receipt;
};
