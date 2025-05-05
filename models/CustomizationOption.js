'use strict';

module.exports = (sequelize, DataTypes) => {
  const CustomizationOption = sequelize.define('CustomizationOption', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    moduleId: {
      type: DataTypes.STRING,
      references: {
        model: 'modules',
        key: 'id'
      }
    },
    availableInPlans: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: ['enterprise']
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
    tableName: 'customization_options',
    timestamps: true
  });

  CustomizationOption.associate = (models) => {
    // Relasi dengan Module
    CustomizationOption.belongsTo(models.Module, {
      foreignKey: 'moduleId',
      as: 'module'
    });

    // Relasi dengan OptionValue
    CustomizationOption.hasMany(models.OptionValue, {
      foreignKey: 'optionId',
      as: 'values'
    });

    // Relasi dengan PartnerCustomization
    CustomizationOption.hasMany(models.PartnerCustomization, {
      foreignKey: 'customizationId',
      as: 'partnerCustomizations'
    });
  };

  return CustomizationOption;
};
