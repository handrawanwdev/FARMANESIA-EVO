'use strict';

module.exports = (sequelize, DataTypes) => {
  const CustomerNote = sequelize.define('CustomerNote', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    customerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'id'
      }
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    createdBy: {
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
    tableName: 'customer_notes',
    timestamps: true
  });

  CustomerNote.associate = function(models) {
    CustomerNote.belongsTo(models.Customer, { foreignKey: 'customerId' });
    CustomerNote.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    CustomerNote.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
  };

  return CustomerNote;
};
