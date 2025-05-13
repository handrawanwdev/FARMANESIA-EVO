'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class FreeTrialPharmacy extends Model {
    static associate(models) {
      // define association here
      FreeTrialPharmacy.belongsTo(models.Partner, {
        foreignKey: 'partnerId',
        as: 'partner',
      });
      
      FreeTrialPharmacy.belongsToMany(models.Module, {
        through: models.FreeTrialModule,
        foreignKey: 'freeTrialId',
        as: 'modules',
      });
    }
  }
  
  FreeTrialPharmacy.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    partnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Partners',
        key: 'id',
      },
    },
    pharmacyName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contactPerson: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    trialDurationDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
    },
    packageType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    deactivationReason: {
      type: DataTypes.TEXT,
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
    modelName: 'FreeTrialPharmacy',
    tableName: 'FreeTrialPharmacies',
    hooks: {
      beforeCreate: (freeTrial) => {
        if (!freeTrial.endDate && freeTrial.startDate && freeTrial.trialDurationDays) {
          // Calculate end date based on startDate and duration
          const startDate = new Date(freeTrial.startDate);
          const endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + freeTrial.trialDurationDays);
          freeTrial.endDate = endDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
        }
      }
    }
  });
  
  return FreeTrialPharmacy;
};
