'use strict';

module.exports = (sequelize, DataTypes) => {
  const CustomerNote = sequelize.define('CustomerNote', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'customers',
          schema: 'customers'
        },
        key: 'id'
      }
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    tableName: 'customer_notes',
    schema: 'customers',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  CustomerNote.associate = function(models) {
    // CustomerNote belongs to Customer
    CustomerNote.belongsTo(models.Customer, {
      foreignKey: 'customer_id',
      as: 'customer'
    });
  };

  return CustomerNote;
};
