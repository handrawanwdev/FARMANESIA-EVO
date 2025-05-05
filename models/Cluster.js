'use strict';

module.exports = (sequelize, DataTypes) => {
  const Cluster = sequelize.define('Cluster', {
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
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'provisioning',
      validate: {
        isIn: [['provisioning', 'active', 'inactive', 'error']]
      }
    },
    region: {
      type: DataTypes.STRING,
      defaultValue: 'asia-southeast1'
    },
    dashboardUrl: {
      type: DataTypes.STRING
    },
    apiEndpoint: {
      type: DataTypes.STRING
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
    tableName: 'clusters',
    timestamps: true
  });

  Cluster.associate = (models) => {
    // Relasi dengan Partner
    Cluster.belongsTo(models.Partner, {
      foreignKey: 'partnerId',
      as: 'partner',
      onDelete: 'CASCADE'
    });

    // Relasi dengan DeployedService
    Cluster.hasMany(models.DeployedService, {
      foreignKey: 'clusterId',
      as: 'services'
    });
  };

  return Cluster;
};
