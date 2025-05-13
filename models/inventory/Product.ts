import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

interface ProductAttributes {
  id: string;
  name: string;
  description?: string;
  price: number;
  costPrice: number;
  barcode?: string;
  sku?: string;
  category: string;
  categoryId?: string;
  categoryColor?: string;
  stock: number;
  unit?: string;
  supplierId?: string;
  supplier?: string;
  location?: string;
  shelfPositionId?: string;
  reorderPoint?: number;
  expiry?: Date;
  image?: string;
  isToling?: boolean;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  public id!: string;
  public name!: string;
  public description!: string;
  public price!: number;
  public costPrice!: number;
  public barcode!: string;
  public sku!: string;
  public category!: string;
  public categoryId!: string;
  public categoryColor!: string;
  public stock!: number;
  public unit!: string;
  public supplierId!: string;
  public supplier!: string;
  public location!: string;
  public shelfPositionId!: string;
  public reorderPoint!: number;
  public expiry!: Date;
  public image!: string;
  public isToling!: boolean;
  public tenantId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt!: Date;

  static initModel(sequelize: Sequelize): typeof Product {
    Product.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      costPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0
      },
      barcode: {
        type: DataTypes.STRING,
        allowNull: true
      },
      sku: {
        type: DataTypes.STRING,
        allowNull: true
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'product_categories',
          key: 'id'
        }
      },
      categoryColor: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '#ef4444' // Red color as default (following red-orange scheme)
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      unit: {
        type: DataTypes.STRING,
        allowNull: true
      },
      supplierId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'suppliers',
          key: 'id'
        }
      },
      supplier: {
        type: DataTypes.STRING,
        allowNull: true
      },
      location: {
        type: DataTypes.STRING,
        allowNull: true
      },
      shelfPositionId: {
        type: DataTypes.UUID,
        allowNull: true
      },
      reorderPoint: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 10
      },
      expiry: {
        type: DataTypes.DATE,
        allowNull: true
      },
      image: {
        type: DataTypes.STRING,
        allowNull: true
      },
      isToling: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      tenantId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'tenants',
          key: 'id'
        }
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
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true
      }
    }, {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      paranoid: true, // Enable soft deletes
      timestamps: true,
      indexes: [
        {
          name: 'products_name_idx',
          fields: ['name']
        },
        {
          name: 'products_barcode_idx',
          unique: true,
          fields: ['barcode']
        },
        {
          name: 'products_sku_idx',
          unique: true,
          fields: ['sku']
        },
        {
          name: 'products_category_idx',
          fields: ['categoryId']
        },
        {
          name: 'products_supplier_idx',
          fields: ['supplierId']
        },
        {
          name: 'products_tenant_idx',
          fields: ['tenantId']
        }
      ]
    });

    return Product;
  }

  static associate(models: any) {
    // Define associations
    Product.belongsTo(models.ProductCategory, { foreignKey: 'categoryId', as: 'productCategory' });
    Product.belongsTo(models.Supplier, { foreignKey: 'supplierId', as: 'productSupplier' });
    Product.belongsTo(models.Tenant, { foreignKey: 'tenantId', as: 'tenant' });
    Product.hasMany(models.InventoryBatch, { foreignKey: 'productId', as: 'batches' });
    Product.hasMany(models.TransactionItem, { foreignKey: 'productId', as: 'transactionItems' });
  }
}

export default Product;
