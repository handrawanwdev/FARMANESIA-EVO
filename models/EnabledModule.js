'use strict';

module.exports = (sequelize, DataTypes) => {
  const EnabledModule = sequelize.define('EnabledModule', {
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
    moduleId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'modules',
        key: 'id'
      }
    },
    activatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'inactive', 'paused']]
      }
    },
    version: {
      type: DataTypes.STRING,
      defaultValue: '1.0.0'
    },
    expiresAt: {
      type: DataTypes.DATE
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
    tableName: 'enabled_modules',
    timestamps: true
  });

  EnabledModule.associate = (models) => {
    // Relasi dengan Partner
    EnabledModule.belongsTo(models.Partner, {
      foreignKey: 'partnerId',
      as: 'partner',
      onDelete: 'CASCADE'
    });

    // Relasi dengan Module
    EnabledModule.belongsTo(models.Module, {
      foreignKey: 'moduleId',
      as: 'module'
    });
  };

  return EnabledModule;
};
