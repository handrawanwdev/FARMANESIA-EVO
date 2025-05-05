'use strict';

module.exports = (sequelize, DataTypes) => {
  const OptionValue = sequelize.define('OptionValue', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    optionId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'customization_options',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    includedInPlans: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: ['enterprise']
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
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
    tableName: 'option_values',
    timestamps: true
  });

  OptionValue.associate = (models) => {
    // Relasi dengan CustomizationOption
    OptionValue.belongsTo(models.CustomizationOption, {
      foreignKey: 'optionId',
      as: 'option',
      onDelete: 'CASCADE'
    });

    // Relasi dengan PartnerCustomization
    OptionValue.hasMany(models.PartnerCustomization, {
      foreignKey: 'selectedOptionValue',
      as: 'selectedBy'
    });
  };

  return OptionValue;
};
