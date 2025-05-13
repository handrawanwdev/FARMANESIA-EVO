'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ShelfPosition extends Model {
    static associate(models) {
      // Definisikan relasi model jika diperlukan
      // ShelfPosition.hasMany(models.Product, { foreignKey: 'shelfPositionId' });
    }
  }
  
  ShelfPosition.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shelfName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    level: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    section: {
      type: DataTypes.STRING,
    },
    capacity: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
    },
    currentOccupancy: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    productCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    description: {
      type: DataTypes.TEXT,
    },
    tenantId: {
      type: DataTypes.STRING,
    }
  }, {
    sequelize,
    modelName: 'ShelfPosition',
    tableName: 'shelf_positions',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  
  return ShelfPosition;
};
