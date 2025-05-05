'use strict';

module.exports = (sequelize, DataTypes) => {
  const DeployedService = sequelize.define('DeployedService', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    clusterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'clusters',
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
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'deploying',
      validate: {
        isIn: [['deploying', 'running', 'stopped', 'error']]
      }
    },
    endpoint: {
      type: DataTypes.STRING
    },
    version: {
      type: DataTypes.STRING,
      defaultValue: '1.0.0'
    },
    deployedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    lastUpdatedAt: {
      type: DataTypes.DATE
    },
    config: {
      type: DataTypes.JSONB,
      defaultValue: {}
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
    tableName: 'deployed_services',
    timestamps: true
  });

  DeployedService.associate = (models) => {
    // Relasi dengan Cluster
    DeployedService.belongsTo(models.Cluster, {
      foreignKey: 'clusterId',
      as: 'cluster',
      onDelete: 'CASCADE'
    });

    // Relasi dengan Module
    DeployedService.belongsTo(models.Module, {
      foreignKey: 'moduleId',
      as: 'module'
    });
  };

  return DeployedService;
};
