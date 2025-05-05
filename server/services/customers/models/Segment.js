'use strict';

module.exports = (sequelize, DataTypes) => {
  const Segment = sequelize.define('Segment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    criteria: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    auto_assign: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    tableName: 'segments',
    schema: 'customers',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  Segment.associate = function(models) {
    // Segment belongs to many Customers through CustomerSegment
    Segment.belongsToMany(models.Customer, {
      through: 'customer_segments',
      foreignKey: 'segment_id',
      otherKey: 'customer_id',
      as: 'customers'
    });
  };

  return Segment;
};
