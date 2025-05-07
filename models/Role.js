'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Role extends Model {
    static associate(models) {
      // Define associations
      Role.hasMany(models.User, {
        foreignKey: 'roleId',
        as: 'users'
      });
      
      Role.hasMany(models.Permission, {
        foreignKey: 'roleId',
        as: 'permissions'
      });
    }
  }
  
  Role.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    systemDefined: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    scope: {
      type: DataTypes.ENUM('partner_admin', 'pharmacy', 'system'),
      allowNull: false,
      defaultValue: 'pharmacy'
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Role',
    tableName: 'roles',
    timestamps: true
  });
  
  return Role;
};
