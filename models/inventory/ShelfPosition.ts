import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

interface ShelfPositionAttributes {
  id: string;
  code: string;
  shelfName: string;
  rackId: string;
  level: number;
  section: string;
  capacity: number;
  currentOccupancy: number;
  description?: string;
  isActive: boolean;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

interface ShelfPositionCreationAttributes extends Optional<ShelfPositionAttributes, 'id' | 'level' | 'section' | 'capacity' | 'currentOccupancy' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class ShelfPosition extends Model<ShelfPositionAttributes, ShelfPositionCreationAttributes> implements ShelfPositionAttributes {
  public id!: string;
  public code!: string;
  public shelfName!: string;
  public rackId!: string;
  public level!: number;
  public section!: string;
  public capacity!: number;
  public currentOccupancy!: number;
  public description!: string;
  public isActive!: boolean;
  public tenantId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt!: Date;

  static initModel(sequelize: Sequelize): typeof ShelfPosition {
    ShelfPosition.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false
      },
      shelfName: {
        type: DataTypes.STRING,
        allowNull: false
      },
      rackId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'racks',
          key: 'id'
        }
      },
      level: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      section: {
        type: DataTypes.STRING,
        allowNull: true
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
      },
      currentOccupancy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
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
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true
      }
    }, {
      sequelize,
      modelName: 'ShelfPosition',
      tableName: 'shelf_positions',
      paranoid: true, // Enable soft deletes
      timestamps: true,
      indexes: [
        {
          name: 'shelf_positions_code_rack_idx',
          unique: true,
          fields: ['code', 'rackId']
        },
        {
          name: 'shelf_positions_rack_idx',
          fields: ['rackId']
        },
        {
          name: 'shelf_positions_tenant_idx',
          fields: ['tenantId']
        }
      ]
    });

    return ShelfPosition;
  }

  static associate(models: any) {
    // Define associations
    ShelfPosition.belongsTo(models.Rack, { foreignKey: 'rackId', as: 'rack' });
    ShelfPosition.hasMany(models.Product, { foreignKey: 'shelfPositionId', as: 'products' });
    ShelfPosition.belongsTo(models.Tenant, { foreignKey: 'tenantId', as: 'tenant' });
  }
}

export default ShelfPosition;
