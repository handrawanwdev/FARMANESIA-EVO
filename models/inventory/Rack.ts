import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

interface RackAttributes {
  id: string;
  code: string;
  name: string;
  warehouseId: string;
  floor: number;
  capacity: number;
  productCount: number;
  description?: string;
  isActive: boolean;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

interface RackCreationAttributes extends Optional<RackAttributes, 'id' | 'floor' | 'capacity' | 'productCount' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class Rack extends Model<RackAttributes, RackCreationAttributes> implements RackAttributes {
  public id!: string;
  public code!: string;
  public name!: string;
  public warehouseId!: string;
  public floor!: number;
  public capacity!: number;
  public productCount!: number;
  public description!: string;
  public isActive!: boolean;
  public tenantId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt!: Date;

  static initModel(sequelize: Sequelize): typeof Rack {
    Rack.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      warehouseId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'warehouses',
          key: 'id'
        }
      },
      floor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
      },
      productCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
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
      modelName: 'Rack',
      tableName: 'racks',
      paranoid: true, // Enable soft deletes
      timestamps: true,
      indexes: [
        {
          name: 'racks_code_warehouse_idx',
          unique: true,
          fields: ['code', 'warehouseId']
        },
        {
          name: 'racks_warehouse_idx',
          fields: ['warehouseId']
        },
        {
          name: 'racks_tenant_idx',
          fields: ['tenantId']
        }
      ]
    });

    return Rack;
  }

  static associate(models: any) {
    // Define associations
    Rack.belongsTo(models.Warehouse, { foreignKey: 'warehouseId', as: 'warehouse' });
    Rack.hasMany(models.ShelfPosition, { foreignKey: 'rackId', as: 'shelfPositions' });
    Rack.belongsTo(models.Tenant, { foreignKey: 'tenantId', as: 'tenant' });
  }
}

export default Rack;
