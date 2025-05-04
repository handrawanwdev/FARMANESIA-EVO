'use strict';

module.exports = (sequelize, DataTypes) => {
  const InventoryOpname = sequelize.define('InventoryOpname', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    opnameNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'DRAFT' // DRAFT, IN_PROGRESS, COMPLETED
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    conductedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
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
    }
  }, {
    tableName: 'inventory_opnames',
    timestamps: true
  });

  InventoryOpname.associate = function(models) {
    InventoryOpname.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    InventoryOpname.belongsTo(models.User, { foreignKey: 'conductedBy' });
    InventoryOpname.hasMany(models.InventoryOpnameItem, { foreignKey: 'opnameId' });
  };

  return InventoryOpname;
};
