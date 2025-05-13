'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class FreeTrialModule extends Model {
    static associate(models) {
      // No direct associations needed as this is a junction table
    }
  }
  
  FreeTrialModule.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    freeTrialId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'FreeTrialPharmacies',
        key: 'id',
      },
    },
    moduleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Modules',
        key: 'id',
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  }, {
    sequelize,
    modelName: 'FreeTrialModule',
    tableName: 'FreeTrialModules',
  });
  
  return FreeTrialModule;
};
