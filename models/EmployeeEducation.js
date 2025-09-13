'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeEducation = sequelize.define('EmployeeEducation', {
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
    level: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Education level (S1, S2, D3, etc.)'
    },
    institution: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Educational institution name'
    },
    major: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Field of study/major'
    },
    graduationYear: {
      type: DataTypes.STRING,
      allowNull: false
    },
    gpa: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      comment: 'Grade Point Average'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    tableName: 'employee_education',
    timestamps: true
  });

  EmployeeEducation.associate = (models) => {
    EmployeeEducation.belongsTo(models.Employee, {
      foreignKey: 'employeeId',
      as: 'employee'
    });
  };

  return EmployeeEducation;
};
