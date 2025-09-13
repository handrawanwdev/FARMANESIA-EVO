'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeSkill = sequelize.define('EmployeeSkill', {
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
    skillName: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Skill name/title'
    },
    proficiencyLevel: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'),
      allowNull: true,
      defaultValue: 'INTERMEDIATE'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    tableName: 'employee_skills',
    timestamps: true
  });

  EmployeeSkill.associate = (models) => {
    EmployeeSkill.belongsTo(models.Employee, {
      foreignKey: 'employeeId',
      as: 'employee'
    });
  };

  return EmployeeSkill;
};
