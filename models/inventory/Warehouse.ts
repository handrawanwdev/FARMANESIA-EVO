import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

interface WarehouseAttributes {
  id: string;
  code: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  capacity: number;
  productCount: number;
  isActive: boolean;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

interface WarehouseCreationAttributes extends Optional<WarehouseAttributes, 'id' | 'capacity' | 'productCount' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class Warehouse extends Model<WarehouseAttributes, WarehouseCreationAttributes> implements WarehouseAttributes {
  public id!: string;
  public code!: string;
  public name!: string;
  public address!: string;
  public phone!: string;
  public email!: string;
  public capacity!: number;
  public productCount!: number;
  public isActive!: boolean;
  public tenantId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt!: Date;

  static initModel(sequelize: Sequelize): typeof Warehouse {
    Warehouse.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1000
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
      modelName: 'Warehouse',
      tableName: 'warehouses',
      paranoid: true, // Enable soft deletes
      timestamps: true,
      indexes: [
        {
          name: 'warehouses_code_idx',
          unique: true,
          fields: ['code']
        },
        {
          name: 'warehouses_name_idx',
          fields: ['name']
        },
        {
          name: 'warehouses_tenant_idx',
          fields: ['tenantId']
        }
      ]
    });

    return Warehouse;
  }

  static associate(models: any) {
    // Define associations
    Warehouse.hasMany(models.Rack, { foreignKey: 'warehouseId', as: 'racks' });
    Warehouse.belongsTo(models.Tenant, { foreignKey: 'tenantId', as: 'tenant' });
  }
}

export default Warehouse;
