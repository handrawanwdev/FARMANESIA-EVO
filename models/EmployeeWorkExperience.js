'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeWorkExperience = sequelize.define('EmployeeWorkExperience', {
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
    company: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Company/organization name'
    },
    position: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Job position/title'
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Null if current job'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Job responsibilities and achievements'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    tableName: 'employee_work_experience',
    timestamps: true
  });

  EmployeeWorkExperience.associate = (models) => {
    EmployeeWorkExperience.belongsTo(models.Employee, {
      foreignKey: 'employeeId',
      as: 'employee'
    });
  };

  return EmployeeWorkExperience;
};
