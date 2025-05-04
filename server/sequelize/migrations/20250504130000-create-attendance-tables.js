'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Membuat tabel attendance_logs
    await queryInterface.createTable('attendance_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      scheduleId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'schedules',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      checkInTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      checkOutTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      scheduledStartTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      scheduledEndTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM,
        values: ['PRESENT', 'ABSENT', 'LATE', 'EARLY_LEAVE', 'LEAVE'],
        defaultValue: 'ABSENT'
      },
      lateMinutes: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      earlyLeaveMinutes: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Membuat tabel shift_changes
    await queryInterface.createTable('shift_changes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      originalScheduleId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'schedules',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      newScheduleId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'schedules',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      requestDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      approvalDate: {
        type: Sequelize.DATE,
        allowNull: true
      },
      approvedById: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      status: {
        type: Sequelize.ENUM,
        values: ['PENDING', 'APPROVED', 'REJECTED'],
        defaultValue: 'PENDING'
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      tenantId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Index untuk meningkatkan performa
    await queryInterface.addIndex('attendance_logs', ['userId', 'date']);
    await queryInterface.addIndex('attendance_logs', ['date']);
    await queryInterface.addIndex('attendance_logs', ['status']);
    await queryInterface.addIndex('attendance_logs', ['tenantId']);
    
    await queryInterface.addIndex('shift_changes', ['userId']);
    await queryInterface.addIndex('shift_changes', ['originalScheduleId']);
    await queryInterface.addIndex('shift_changes', ['status']);
    await queryInterface.addIndex('shift_changes', ['tenantId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('shift_changes');
    await queryInterface.dropTable('attendance_logs');
  }
};
