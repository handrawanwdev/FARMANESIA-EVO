'use strict';

module.exports = (sequelize, DataTypes) => {
  const PartnerCustomization = sequelize.define('PartnerCustomization', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    partnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    customizationId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'customization_options',
        key: 'id'
      }
    },
    selectedOptionValue: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'option_values',
        key: 'id'
      }
    },
    appliedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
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
    tableName: 'partner_customizations',
    timestamps: true
  });

  PartnerCustomization.associate = (models) => {
    // Relasi dengan Partner
    PartnerCustomization.belongsTo(models.Partner, {
      foreignKey: 'partnerId',
      as: 'partner',
      onDelete: 'CASCADE'
    });

    // Relasi dengan CustomizationOption
    PartnerCustomization.belongsTo(models.CustomizationOption, {
      foreignKey: 'customizationId',
      as: 'customizationOption'
    });

    // Relasi dengan OptionValue
    PartnerCustomization.belongsTo(models.OptionValue, {
      foreignKey: 'selectedOptionValue',
      as: 'selectedValue'
    });
  };

  return PartnerCustomization;
};
