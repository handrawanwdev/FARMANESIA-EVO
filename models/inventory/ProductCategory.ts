import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

interface ProductCategoryAttributes {
  id: string;
  name: string;
  description?: string;
  color?: string;
  productCount: number;
  isActive: boolean;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

interface ProductCategoryCreationAttributes extends Optional<ProductCategoryAttributes, 'id' | 'productCount' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class ProductCategory extends Model<ProductCategoryAttributes, ProductCategoryCreationAttributes> implements ProductCategoryAttributes {
  public id!: string;
  public name!: string;
  public description!: string;
  public color!: string;
  public productCount!: number;
  public isActive!: boolean;
  public tenantId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt!: Date;

  static initModel(sequelize: Sequelize): typeof ProductCategory {
    ProductCategory.init({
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
      color: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '#ef4444' // Default red color (consistent with red-orange theme)
      },
      productCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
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
      modelName: 'ProductCategory',
      tableName: 'product_categories',
      paranoid: true, // Enable soft deletes
      timestamps: true,
      indexes: [
        {
          name: 'product_categories_name_idx',
          fields: ['name']
        },
        {
          name: 'product_categories_tenant_idx',
          fields: ['tenantId']
        }
      ]
    });

    return ProductCategory;
  }

  static associate(models: any) {
    // Define associations
    ProductCategory.hasMany(models.Product, { foreignKey: 'categoryId', as: 'products' });
    ProductCategory.belongsTo(models.Tenant, { foreignKey: 'tenantId', as: 'tenant' });
  }
}

export default ProductCategory;
