'use strict';

module.exports = (sequelize, DataTypes) => {
  const CustomerSegment = sequelize.define('CustomerSegment', {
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
    segment_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'segments',
          schema: 'customers'
        },
        key: 'id'
      }
    }
  }, {
    tableName: 'customer_segments',
    schema: 'customers',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return CustomerSegment;
};
