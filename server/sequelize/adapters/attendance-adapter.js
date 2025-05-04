'use strict';

const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const { format, differenceInMinutes, parseISO } = require('date-fns');

/**
 * Adapter untuk attendance logs dan shift changes menggunakan Sequelize
 */
class SequelizeAttendanceAdapter {
  constructor(models) {
    this.models = models;
  }

  async findAttendanceLogsByDate(tenantId, startDate, endDate, userId = null) {
    const whereClause = {
      tenantId,
      date: {
        [Op.between]: [startDate, endDate]
      }
    };

    if (userId) {
      whereClause.userId = userId;
    }

    const attendanceLogs = await this.models.AttendanceLog.findAll({
      where: whereClause,
      include: [
        {
          model: this.models.User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.Schedule,
          as: 'schedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        }
      ],
      order: [['date', 'DESC'], ['checkInTime', 'DESC']]
    });

    return attendanceLogs;
  }

  async findAttendanceLogsByUser(tenantId, userId, startDate, endDate) {
    return this.findAttendanceLogsByDate(tenantId, startDate, endDate, userId);
  }

  async createAttendanceLog(data) {
    const { userId, scheduleId, date, checkInTime, checkOutTime, 
      scheduledStartTime, scheduledEndTime, status, notes, tenantId } = data;

    let lateMinutes = 0;
    let earlyLeaveMinutes = 0;
    let calculatedStatus = status || 'ABSENT';

    // Kalkulasi keterlambatan jika ada
    if (checkInTime && scheduledStartTime) {
      const checkInDate = typeof checkInTime === 'string' ? parseISO(checkInTime) : checkInTime;
      const scheduleStartDate = typeof scheduledStartTime === 'string' ? parseISO(scheduledStartTime) : scheduledStartTime;
      
      if (checkInDate > scheduleStartDate) {
        lateMinutes = differenceInMinutes(checkInDate, scheduleStartDate);
        if (lateMinutes > 0) {
          calculatedStatus = 'LATE';
        }
      }
    }

    // Kalkulasi pulang awal jika ada
    if (checkOutTime && scheduledEndTime) {
      const checkOutDate = typeof checkOutTime === 'string' ? parseISO(checkOutTime) : checkOutTime;
      const scheduleEndDate = typeof scheduledEndTime === 'string' ? parseISO(scheduledEndTime) : scheduledEndTime;
      
      if (checkOutDate < scheduleEndDate) {
        earlyLeaveMinutes = differenceInMinutes(scheduleEndDate, checkOutDate);
        if (earlyLeaveMinutes > 0 && calculatedStatus !== 'LATE') {
          calculatedStatus = 'EARLY_LEAVE';
        }
      }
    }

    // Jika check-in dan check-out lengkap dan tidak telat/pulang awal
    if (checkInTime && checkOutTime && calculatedStatus !== 'LATE' && calculatedStatus !== 'EARLY_LEAVE') {
      calculatedStatus = 'PRESENT';
    }

    const attendanceLog = await this.models.AttendanceLog.create({
      id: uuidv4(),
      userId,
      scheduleId,
      date,
      checkInTime,
      checkOutTime,
      scheduledStartTime,
      scheduledEndTime,
      status: calculatedStatus,
      lateMinutes,
      earlyLeaveMinutes,
      notes,
      tenantId
    });

    return attendanceLog;
  }

  async updateAttendanceLog(id, data) {
    const { checkInTime, checkOutTime, scheduledStartTime, scheduledEndTime, status, notes } = data;
    
    const attendanceLog = await this.models.AttendanceLog.findByPk(id);
    if (!attendanceLog) {
      throw new Error('Attendance log not found');
    }

    let lateMinutes = attendanceLog.lateMinutes;
    let earlyLeaveMinutes = attendanceLog.earlyLeaveMinutes;
    let calculatedStatus = status || attendanceLog.status;

    // Recalculate late minutes if check-in time or scheduled start time changed
    if ((checkInTime && checkInTime !== attendanceLog.checkInTime) || 
        (scheduledStartTime && scheduledStartTime !== attendanceLog.scheduledStartTime)) {
      
      const newCheckInTime = checkInTime || attendanceLog.checkInTime;
      const newScheduledStartTime = scheduledStartTime || attendanceLog.scheduledStartTime;

      if (newCheckInTime && newScheduledStartTime) {
        const checkInDate = typeof newCheckInTime === 'string' ? parseISO(newCheckInTime) : newCheckInTime;
        const scheduleStartDate = typeof newScheduledStartTime === 'string' ? parseISO(newScheduledStartTime) : newScheduledStartTime;
        
        if (checkInDate > scheduleStartDate) {
          lateMinutes = differenceInMinutes(checkInDate, scheduleStartDate);
          if (lateMinutes > 0) {
            calculatedStatus = 'LATE';
          }
        } else {
          lateMinutes = 0;
        }
      }
    }

    // Recalculate early leave minutes if check-out time or scheduled end time changed
    if ((checkOutTime && checkOutTime !== attendanceLog.checkOutTime) || 
        (scheduledEndTime && scheduledEndTime !== attendanceLog.scheduledEndTime)) {
      
      const newCheckOutTime = checkOutTime || attendanceLog.checkOutTime;
      const newScheduledEndTime = scheduledEndTime || attendanceLog.scheduledEndTime;

      if (newCheckOutTime && newScheduledEndTime) {
        const checkOutDate = typeof newCheckOutTime === 'string' ? parseISO(newCheckOutTime) : newCheckOutTime;
        const scheduleEndDate = typeof newScheduledEndTime === 'string' ? parseISO(newScheduledEndTime) : newScheduledEndTime;
        
        if (checkOutDate < scheduleEndDate) {
          earlyLeaveMinutes = differenceInMinutes(scheduleEndDate, checkOutDate);
          if (earlyLeaveMinutes > 0 && calculatedStatus !== 'LATE') {
            calculatedStatus = 'EARLY_LEAVE';
          }
        } else {
          earlyLeaveMinutes = 0;
        }
      }
    }

    // If check-in and check-out are complete and no tardiness
    const finalCheckInTime = checkInTime || attendanceLog.checkInTime;
    const finalCheckOutTime = checkOutTime || attendanceLog.checkOutTime;
    
    if (finalCheckInTime && finalCheckOutTime && lateMinutes === 0 && earlyLeaveMinutes === 0) {
      calculatedStatus = 'PRESENT';
    }

    await attendanceLog.update({
      checkInTime: checkInTime || attendanceLog.checkInTime,
      checkOutTime: checkOutTime || attendanceLog.checkOutTime,
      scheduledStartTime: scheduledStartTime || attendanceLog.scheduledStartTime,
      scheduledEndTime: scheduledEndTime || attendanceLog.scheduledEndTime,
      status: calculatedStatus,
      lateMinutes,
      earlyLeaveMinutes,
      notes: notes !== undefined ? notes : attendanceLog.notes
    });

    return this.models.AttendanceLog.findByPk(id, {
      include: [
        {
          model: this.models.User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.Schedule,
          as: 'schedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        }
      ]
    });
  }

  async getAttendanceSummary(tenantId, startDate, endDate) {
    const attendanceLogs = await this.findAttendanceLogsByDate(tenantId, startDate, endDate);
    
    // Group by user
    const userAttendance = {};
    
    attendanceLogs.forEach(log => {
      const userId = log.userId;
      if (!userAttendance[userId]) {
        userAttendance[userId] = {
          user: log.user,
          totalDays: 0,
          present: 0,
          absent: 0,
          late: 0,
          earlyLeave: 0,
          leave: 0,
          totalLateMinutes: 0,
          totalEarlyLeaveMinutes: 0
        };
      }
      
      userAttendance[userId].totalDays++;
      
      switch (log.status) {
        case 'PRESENT':
          userAttendance[userId].present++;
          break;
        case 'ABSENT':
          userAttendance[userId].absent++;
          break;
        case 'LATE':
          userAttendance[userId].late++;
          userAttendance[userId].totalLateMinutes += log.lateMinutes;
          break;
        case 'EARLY_LEAVE':
          userAttendance[userId].earlyLeave++;
          userAttendance[userId].totalEarlyLeaveMinutes += log.earlyLeaveMinutes;
          break;
        case 'LEAVE':
          userAttendance[userId].leave++;
          break;
      }
    });
    
    return Object.values(userAttendance);
  }

  // Shift Changes adapter methods
  async findShiftChangesByUser(tenantId, userId, status = null) {
    const whereClause = {
      tenantId,
      userId
    };

    if (status) {
      whereClause.status = status;
    }

    const shiftChanges = await this.models.ShiftChange.findAll({
      where: whereClause,
      include: [
        {
          model: this.models.User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.User,
          as: 'approver',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.Schedule,
          as: 'originalSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        },
        {
          model: this.models.Schedule,
          as: 'newSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        }
      ],
      order: [['requestDate', 'DESC']]
    });

    return shiftChanges;
  }

  async findAllShiftChanges(tenantId, status = null, startDate = null, endDate = null) {
    const whereClause = { tenantId };

    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.requestDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const shiftChanges = await this.models.ShiftChange.findAll({
      where: whereClause,
      include: [
        {
          model: this.models.User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.User,
          as: 'approver',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.Schedule,
          as: 'originalSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        },
        {
          model: this.models.Schedule,
          as: 'newSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        }
      ],
      order: [['requestDate', 'DESC']]
    });

    return shiftChanges;
  }

  async createShiftChange(data) {
    const { userId, originalScheduleId, newScheduleId, reason, tenantId } = data;

    const shiftChange = await this.models.ShiftChange.create({
      id: uuidv4(),
      userId,
      originalScheduleId,
      newScheduleId,
      requestDate: new Date(),
      status: 'PENDING',
      reason,
      tenantId
    });

    return shiftChange;
  }

  async updateShiftChangeStatus(id, approvedById, status, tenantId) {
    const shiftChange = await this.models.ShiftChange.findOne({
      where: { id, tenantId }
    });

    if (!shiftChange) {
      throw new Error('Shift change not found');
    }

    await shiftChange.update({
      status,
      approvedById,
      approvalDate: new Date()
    });

    return this.models.ShiftChange.findByPk(id, {
      include: [
        {
          model: this.models.User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.User,
          as: 'approver',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: this.models.Schedule,
          as: 'originalSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        },
        {
          model: this.models.Schedule,
          as: 'newSchedule',
          attributes: ['id', 'title', 'startTime', 'endTime', 'location']
        }
      ]
    });
  }
}

/**
 * Adapter untuk attendance logs dan shift changes menggunakan Prisma
 */
class PrismaAttendanceAdapter {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findAttendanceLogsByDate(tenantId, startDate, endDate, userId = null) {
    const whereClause = {
      tenantId,
      date: {
        gte: startDate,
        lte: endDate
      }
    };

    if (userId) {
      whereClause.userId = userId;
    }

    const attendanceLogs = await this.prisma.attendanceLog.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        schedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        }
      },
      orderBy: [
        { date: 'desc' },
        { checkInTime: 'desc' }
      ]
    });

    return attendanceLogs;
  }

  async findAttendanceLogsByUser(tenantId, userId, startDate, endDate) {
    return this.findAttendanceLogsByDate(tenantId, startDate, endDate, userId);
  }

  async createAttendanceLog(data) {
    const { userId, scheduleId, date, checkInTime, checkOutTime, 
      scheduledStartTime, scheduledEndTime, status, notes, tenantId } = data;

    let lateMinutes = 0;
    let earlyLeaveMinutes = 0;
    let calculatedStatus = status || 'ABSENT';

    // Sama seperti SequelizeAttendanceAdapter
    if (checkInTime && scheduledStartTime) {
      const checkInDate = typeof checkInTime === 'string' ? parseISO(checkInTime) : checkInTime;
      const scheduleStartDate = typeof scheduledStartTime === 'string' ? parseISO(scheduledStartTime) : scheduledStartTime;
      
      if (checkInDate > scheduleStartDate) {
        lateMinutes = differenceInMinutes(checkInDate, scheduleStartDate);
        if (lateMinutes > 0) {
          calculatedStatus = 'LATE';
        }
      }
    }

    if (checkOutTime && scheduledEndTime) {
      const checkOutDate = typeof checkOutTime === 'string' ? parseISO(checkOutTime) : checkOutTime;
      const scheduleEndDate = typeof scheduledEndTime === 'string' ? parseISO(scheduledEndTime) : scheduledEndTime;
      
      if (checkOutDate < scheduleEndDate) {
        earlyLeaveMinutes = differenceInMinutes(scheduleEndDate, checkOutDate);
        if (earlyLeaveMinutes > 0 && calculatedStatus !== 'LATE') {
          calculatedStatus = 'EARLY_LEAVE';
        }
      }
    }

    if (checkInTime && checkOutTime && calculatedStatus !== 'LATE' && calculatedStatus !== 'EARLY_LEAVE') {
      calculatedStatus = 'PRESENT';
    }

    const attendanceLog = await this.prisma.attendanceLog.create({
      data: {
        id: uuidv4(),
        userId,
        scheduleId,
        date,
        checkInTime,
        checkOutTime,
        scheduledStartTime,
        scheduledEndTime,
        status: calculatedStatus,
        lateMinutes,
        earlyLeaveMinutes,
        notes,
        tenantId
      }
    });

    return attendanceLog;
  }

  async updateAttendanceLog(id, data) {
    // Logika yang sama dengan SequelizeAttendanceAdapter
    const { checkInTime, checkOutTime, scheduledStartTime, scheduledEndTime, status, notes } = data;
    
    const attendanceLog = await this.prisma.attendanceLog.findUnique({
      where: { id }
    });
    
    if (!attendanceLog) {
      throw new Error('Attendance log not found');
    }

    let lateMinutes = attendanceLog.lateMinutes;
    let earlyLeaveMinutes = attendanceLog.earlyLeaveMinutes;
    let calculatedStatus = status || attendanceLog.status;

    // Recalculate late minutes
    if ((checkInTime && checkInTime !== attendanceLog.checkInTime) || 
        (scheduledStartTime && scheduledStartTime !== attendanceLog.scheduledStartTime)) {
      
      const newCheckInTime = checkInTime || attendanceLog.checkInTime;
      const newScheduledStartTime = scheduledStartTime || attendanceLog.scheduledStartTime;

      if (newCheckInTime && newScheduledStartTime) {
        const checkInDate = typeof newCheckInTime === 'string' ? parseISO(newCheckInTime) : newCheckInTime;
        const scheduleStartDate = typeof newScheduledStartTime === 'string' ? parseISO(newScheduledStartTime) : newScheduledStartTime;
        
        if (checkInDate > scheduleStartDate) {
          lateMinutes = differenceInMinutes(checkInDate, scheduleStartDate);
          if (lateMinutes > 0) {
            calculatedStatus = 'LATE';
          }
        } else {
          lateMinutes = 0;
        }
      }
    }

    // Recalculate early leave minutes
    if ((checkOutTime && checkOutTime !== attendanceLog.checkOutTime) || 
        (scheduledEndTime && scheduledEndTime !== attendanceLog.scheduledEndTime)) {
      
      const newCheckOutTime = checkOutTime || attendanceLog.checkOutTime;
      const newScheduledEndTime = scheduledEndTime || attendanceLog.scheduledEndTime;

      if (newCheckOutTime && newScheduledEndTime) {
        const checkOutDate = typeof newCheckOutTime === 'string' ? parseISO(newCheckOutTime) : newCheckOutTime;
        const scheduleEndDate = typeof newScheduledEndTime === 'string' ? parseISO(newScheduledEndTime) : newScheduledEndTime;
        
        if (checkOutDate < scheduleEndDate) {
          earlyLeaveMinutes = differenceInMinutes(scheduleEndDate, checkOutDate);
          if (earlyLeaveMinutes > 0 && calculatedStatus !== 'LATE') {
            calculatedStatus = 'EARLY_LEAVE';
          }
        } else {
          earlyLeaveMinutes = 0;
        }
      }
    }

    // Check for present status
    const finalCheckInTime = checkInTime || attendanceLog.checkInTime;
    const finalCheckOutTime = checkOutTime || attendanceLog.checkOutTime;
    
    if (finalCheckInTime && finalCheckOutTime && lateMinutes === 0 && earlyLeaveMinutes === 0) {
      calculatedStatus = 'PRESENT';
    }

    const updatedLog = await this.prisma.attendanceLog.update({
      where: { id },
      data: {
        checkInTime: checkInTime || undefined,
        checkOutTime: checkOutTime || undefined,
        scheduledStartTime: scheduledStartTime || undefined,
        scheduledEndTime: scheduledEndTime || undefined,
        status: calculatedStatus,
        lateMinutes,
        earlyLeaveMinutes,
        notes: notes !== undefined ? notes : undefined
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        schedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        }
      }
    });

    return updatedLog;
  }

  async getAttendanceSummary(tenantId, startDate, endDate) {
    const attendanceLogs = await this.findAttendanceLogsByDate(tenantId, startDate, endDate);
    
    // Group by user (sama seperti SequelizeAttendanceAdapter)
    const userAttendance = {};
    
    attendanceLogs.forEach(log => {
      const userId = log.userId;
      if (!userAttendance[userId]) {
        userAttendance[userId] = {
          user: log.user,
          totalDays: 0,
          present: 0,
          absent: 0,
          late: 0,
          earlyLeave: 0,
          leave: 0,
          totalLateMinutes: 0,
          totalEarlyLeaveMinutes: 0
        };
      }
      
      userAttendance[userId].totalDays++;
      
      switch (log.status) {
        case 'PRESENT':
          userAttendance[userId].present++;
          break;
        case 'ABSENT':
          userAttendance[userId].absent++;
          break;
        case 'LATE':
          userAttendance[userId].late++;
          userAttendance[userId].totalLateMinutes += log.lateMinutes;
          break;
        case 'EARLY_LEAVE':
          userAttendance[userId].earlyLeave++;
          userAttendance[userId].totalEarlyLeaveMinutes += log.earlyLeaveMinutes;
          break;
        case 'LEAVE':
          userAttendance[userId].leave++;
          break;
      }
    });
    
    return Object.values(userAttendance);
  }

  // Shift Changes adapter methods
  async findShiftChangesByUser(tenantId, userId, status = null) {
    const whereClause = {
      tenantId,
      userId
    };

    if (status) {
      whereClause.status = status;
    }

    const shiftChanges = await this.prisma.shiftChange.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        approver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        originalSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        },
        newSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        }
      },
      orderBy: { requestDate: 'desc' }
    });

    return shiftChanges;
  }

  async findAllShiftChanges(tenantId, status = null, startDate = null, endDate = null) {
    const whereClause = { tenantId };

    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.requestDate = {
        gte: startDate,
        lte: endDate
      };
    }

    const shiftChanges = await this.prisma.shiftChange.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        approver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        originalSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        },
        newSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        }
      },
      orderBy: { requestDate: 'desc' }
    });

    return shiftChanges;
  }

  async createShiftChange(data) {
    const { userId, originalScheduleId, newScheduleId, reason, tenantId } = data;

    const shiftChange = await this.prisma.shiftChange.create({
      data: {
        id: uuidv4(),
        userId,
        originalScheduleId,
        newScheduleId,
        requestDate: new Date(),
        status: 'PENDING',
        reason,
        tenantId
      }
    });

    return shiftChange;
  }

  async updateShiftChangeStatus(id, approvedById, status, tenantId) {
    const shiftChange = await this.prisma.shiftChange.findFirst({
      where: { id, tenantId }
    });

    if (!shiftChange) {
      throw new Error('Shift change not found');
    }

    const updatedShiftChange = await this.prisma.shiftChange.update({
      where: { id },
      data: {
        status,
        approvedById,
        approvalDate: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        approver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        originalSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        },
        newSchedule: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            location: true
          }
        }
      }
    });

    return updatedShiftChange;
  }
}

module.exports = {
  SequelizeAttendanceAdapter,
  PrismaAttendanceAdapter
};
