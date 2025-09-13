'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeCertification = sequelize.define('EmployeeCertification', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    employeeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'employees',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Certification name'
    },
    issuer: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Issuing organization'
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Null if no expiry'
    },
    certificateNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Certificate number/ID'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    tableName: 'employee_certifications',
    timestamps: true
  });

  EmployeeCertification.associate = (models) => {
    EmployeeCertification.belongsTo(models.Employee, {
      foreignKey: 'employeeId',
      as: 'employee'
    });
  };

  return EmployeeCertification;
};
