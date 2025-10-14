'use strict';

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'USER',
      validate: {
        isIn: [['USER', 'ADMIN', 'SUPER_ADMIN', 'ADMIN_OPERASIONAL', 'PHARMACIST', 'DOCTOR', 'CASHIER', 'MANAGER']]
      }
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'inactive', 'pending', 'suspended']]
      }
    },
    emailVerified: {
      type: DataTypes.DATE
    },
    workLocation: {
      type: DataTypes.STRING
    },
    image: {
      type: DataTypes.STRING
    },
    lastLogin: {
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
    tableName: 'users',
    timestamps: true,
    defaultScope: {
      attributes: { exclude: ['password'] }
    },
    scopes: {
      withPassword: {
        attributes: {}
      }
    }
  });

  User.associate = (models) => {
    // Relasi dengan Partner
    User.hasOne(models.Partner, {
      foreignKey: 'userId',
      as: 'partner'
    });

    // Relasi dengan Employee untuk HR integration
    User.hasOne(models.Employee, {
      foreignKey: 'userId',
      as: 'employee'
    });
  };

  return User;
};
