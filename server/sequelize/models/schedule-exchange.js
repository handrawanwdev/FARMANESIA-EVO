'use strict';

module.exports = (sequelize, DataTypes) => {
  const ScheduleExchange = sequelize.define('ScheduleExchange', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    requesterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      field: 'requester_id'
    },
    requesteeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      field: 'requestee_id'
    },
    originalScheduleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'schedules',
        key: 'id'
      },
      field: 'original_schedule_id'
    },
    proposedScheduleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'schedules',
        key: 'id'
      },
      field: 'proposed_schedule_id'
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PENDING', // PENDING, APPROVED, REJECTED, CANCELLED
      validate: {
        isIn: [['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']]
      }
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'rejection_reason'
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'approved_at'
    },
    rejectedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'rejected_at'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'tenants',
        key: 'id'
      },
      field: 'tenant_id'
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at'
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at'
    }
  }, {
    tableName: 'schedule_exchanges',
    timestamps: true,
    underscored: true
  });

  ScheduleExchange.associate = function(models) {
    ScheduleExchange.belongsTo(models.User, {
      foreignKey: 'requester_id',
      as: 'requester'
    });
    
    ScheduleExchange.belongsTo(models.User, {
      foreignKey: 'requestee_id',
      as: 'requestee'
    });
    
    ScheduleExchange.belongsTo(models.Schedule, {
      foreignKey: 'original_schedule_id',
      as: 'originalSchedule'
    });
    
    ScheduleExchange.belongsTo(models.Schedule, {
      foreignKey: 'proposed_schedule_id',
      as: 'proposedSchedule'
    });
    
    ScheduleExchange.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });
  };

  return ScheduleExchange;
};
