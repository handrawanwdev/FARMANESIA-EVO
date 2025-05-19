const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ProductExpiry extends Model {
    static associate(models) {
      // Relasi dengan Product (jika ada)
      if (models.Product) {
        ProductExpiry.belongsTo(models.Product, {
          foreignKey: 'productId',
          as: 'product',
          constraints: false
        });
      }
    }
  }
  
  ProductExpiry.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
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
    sku: {
      type: DataTypes.STRING,
      allowNull: true
    },
    batchNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    manufacturedDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    currentStock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    initialStock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    costPrice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    supplier: {
      type: DataTypes.STRING,
      allowNull: true
    },
    supplierId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('expired', 'critical', 'warning', 'good'),
      allowNull: false,
      defaultValue: 'good'
    },
    actionTaken: {
      type: DataTypes.ENUM('none', 'discard', 'defecta', 'salesPromotion'),
      allowNull: false,
      defaultValue: 'none'
    },
    actionDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    actionBy: {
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
    }
  }, {
    sequelize,
    modelName: 'ProductExpiry',
    tableName: 'product_expiries',
    timestamps: true
  });

  // Hook untuk menghitung dan memperbarui status berdasarkan tanggal kadaluarsa
  ProductExpiry.beforeSave(async (expiry) => {
    if (expiry.changed('expiryDate')) {
      const today = new Date();
      const expiryDate = new Date(expiry.expiryDate);
      
      // Hitung selisih hari
      const oneDay = 24 * 60 * 60 * 1000; // jam * menit * detik * milidetik
      const diffDays = Math.round((expiryDate.getTime() - today.getTime()) / oneDay);
      
      // Set status berdasarkan selisih hari
      if (diffDays <= 0) {
        expiry.status = 'expired';
      } else if (diffDays <= 30) {
        expiry.status = 'critical';
      } else if (diffDays <= 90) {
        expiry.status = 'warning';
      } else {
        expiry.status = 'good';
      }
    }
  });
  
  return ProductExpiry;
};
