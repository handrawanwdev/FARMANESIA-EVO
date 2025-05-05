'use strict';

module.exports = (sequelize, DataTypes) => {
  const Partner = sequelize.define('Partner', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['Pharmacy', 'Clinic Pharmacy', 'Pharmacy Chain']]
      }
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'active', 'inactive']]
      }
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address: {
      type: DataTypes.TEXT
    },
    phone: {
      type: DataTypes.STRING
    },
    email: {
      type: DataTypes.STRING,
      validate: {
        isEmail: true
      }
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
    tableName: 'partners',
    timestamps: true
  });

  Partner.associate = (models) => {
    // Relasi dengan Subscription
    Partner.hasOne(models.Subscription, {
      foreignKey: 'partnerId',
      as: 'subscription'
    });

    // Relasi dengan Cluster
    Partner.hasOne(models.Cluster, {
      foreignKey: 'partnerId',
      as: 'cluster'
    });

    // Relasi dengan EnabledModule
    Partner.hasMany(models.EnabledModule, {
      foreignKey: 'partnerId',
      as: 'enabledModules'
    });

    // Relasi dengan PartnerCustomization
    Partner.hasMany(models.PartnerCustomization, {
      foreignKey: 'partnerId',
      as: 'customizations'
    });
  };

  return Partner;
};
