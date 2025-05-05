'use strict';

module.exports = (sequelize, DataTypes) => {
  const Service = sequelize.define('Service', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    duration: {
      type: DataTypes.INTEGER, // in minutes
      allowNull: false,
      defaultValue: 30
    },
    price: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    required_role: {
      type: DataTypes.ENUM('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY'),
      defaultValue: 'ANY'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'services',
    schema: 'schedules',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  Service.associate = function(models) {
    // Service has many Appointments
    Service.hasMany(models.Appointment, {
      foreignKey: 'service_id',
      as: 'appointments'
    });
  };

  return Service;
};
