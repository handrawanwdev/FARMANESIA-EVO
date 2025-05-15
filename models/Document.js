const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Document extends Model {
    static associate(models) {
      // Relasi dengan Receipt (jika ada)
      if (models.Receipt) {
        Document.belongsTo(models.Receipt, {
          foreignKey: 'receiptId',
          as: 'receipt',
          constraints: false
        });
      }
      
      // Relasi dengan Return (jika ada)
      if (models.Return) {
        Document.belongsTo(models.Return, {
          foreignKey: 'returnId',
          as: 'return',
          constraints: false
        });
      }
    }
  }
  
  Document.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    filename: {
      type: DataTypes.STRING,
      allowNull: false
    },
    originalName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fileType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    url: {
      type: DataTypes.STRING,
      allowNull: false
    },
    thumbnailUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // Tambahkan kategori dokumen
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'other',
      validate: {
        isIn: [['invoice', 'delivery-note', 'quality-check', 'product-specification', 'certificate', 'other']]
      }
    },
    // Tambahkan tags dokumen
    tags: {
      type: DataTypes.JSON, // Array of strings
      allowNull: false,
      defaultValue: [],
      get() {
        const value = this.getDataValue('tags');
        return value ? (Array.isArray(value) ? value : JSON.parse(value)) : [];
      },
      set(value) {
        this.setDataValue('tags', Array.isArray(value) ? value : []);
      }
    },
    uploadedBy: {
      type: DataTypes.STRING,
      allowNull: true
    },
    receiptId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
    },
    returnId: {
      type: DataTypes.STRING,
      allowNull: true
      // Hapus references untuk menghindari constraint error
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
    modelName: 'Document',
    tableName: 'documents',
    timestamps: true
  });
  
  return Document;
};
