const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ReceiptItem extends Model {
    static associate(models) {
      // Relasi dengan Receipt (jika ada)
      if (models.Receipt) {
        ReceiptItem.belongsTo(models.Receipt, {
          foreignKey: 'receiptId',
          as: 'receipt',
          constraints: false
        });
      }
      
      // Relasi dengan Product (jika ada)
      if (models.Product) {
        ReceiptItem.belongsTo(models.Product, {
          foreignKey: 'productId',
          as: 'product',
          constraints: false
        });
      }
      
      // Relasi dengan PurchaseOrderItem (jika ada)
      if (models.PurchaseOrderItem) {
        ReceiptItem.belongsTo(models.PurchaseOrderItem, {
          foreignKey: 'purchaseOrderItemId',
          as: 'purchaseOrderItem',
          constraints: false
        });
      }
    }
  }
  
  ReceiptItem.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    receiptId: {
      type: DataTypes.STRING,
      allowNull: false
      // Hapus references untuk menghindari constraint error
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: false
      // Hapus references untuk menghindari constraint error
    },
    productName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    productSku: {
      type: DataTypes.STRING,
      allowNull: true
    },
    purchaseOrderItemId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    batch: {
      type: DataTypes.STRING,
      allowNull: true
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    manufactureDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    receivedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    returnedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
    taxPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 11
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    discountPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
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
    notes: {
      type: DataTypes.TEXT,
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
    }
  }, {
    sequelize,
    modelName: 'ReceiptItem',
    tableName: 'receipt_items',
    timestamps: true
  });
  
  // Hook before create/update untuk menghitung subtotal dan total
  ReceiptItem.beforeSave(async (receiptItem) => {
    // Hanya update kalkulasi jika field-field terkait berubah
    if (receiptItem.changed('quantity') || 
        receiptItem.changed('unitPrice') || 
        receiptItem.changed('taxPercentage') || 
        receiptItem.changed('discountPercentage')) {
      
      const quantity = parseFloat(receiptItem.quantity || 0);
      const unitPrice = parseFloat(receiptItem.unitPrice || 0);
      const taxPercentage = parseFloat(receiptItem.taxPercentage || 0);
      const discountPercentage = parseFloat(receiptItem.discountPercentage || 0);
      
      // Hitung subtotal (quantity * unitPrice)
      const subtotal = quantity * unitPrice;
      receiptItem.subtotal = subtotal;
      
      // Hitung discount amount
      const discountAmount = (subtotal * discountPercentage) / 100;
      receiptItem.discountAmount = discountAmount;
      
      // Hitung tax amount (setelah diskon)
      const taxableAmount = subtotal - discountAmount;
      const taxAmount = (taxableAmount * taxPercentage) / 100;
      receiptItem.taxAmount = taxAmount;
      
      // Hitung total
      receiptItem.total = subtotal - discountAmount + taxAmount;
    }
  });
  
  return ReceiptItem;
};
