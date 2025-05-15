'use strict';

module.exports = (sequelize, DataTypes) => {
  const Module = sequelize.define('Module', {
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
    icon: {
      type: DataTypes.STRING
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    availableInPlans: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: ['enterprise']
    },
    isStandard: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    version: {
      type: DataTypes.STRING,
      defaultValue: '1.0.0'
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
    tableName: 'modules',
    timestamps: true
  });

  Module.associate = (models) => {
    // Periksa apakah model terkait ada sebelum membuat asosiasi
    if (models.EnabledModule) {
      // Relasi dengan EnabledModule
      Module.hasMany(models.EnabledModule, {
        foreignKey: 'moduleId',
        as: 'enabledIn'
      });
    }

    if (models.ModuleFeature) {
      // Relasi dengan ModuleFeature
      Module.hasMany(models.ModuleFeature, {
        foreignKey: 'moduleId',
        as: 'features'
      });
    }

    if (models.CustomizationOption) {
      // Relasi dengan CustomizationOption
      Module.hasMany(models.CustomizationOption, {
        foreignKey: 'moduleId',
        as: 'customizationOptions'
      });
    }
  };

  return Module;
};
