'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul Schedule
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data jadwal
 */

// Mendapatkan daftar jadwal
const getSchedules = async (tenantId, startDate, endDate, userId = null, type = null, limit = 100, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      // Filter berdasarkan range tanggal
      if (startDate && endDate) {
        where.OR = [
          // Event yang dimulai dalam rentang waktu
          {
            startTime: {
              gte: new Date(startDate),
              lte: new Date(endDate)
            }
          },
          // Event yang berakhir dalam rentang waktu
          {
            endTime: {
              gte: new Date(startDate),
              lte: new Date(endDate)
            }
          },
          // Event yang melingkupi rentang waktu
          {
            AND: [
              { startTime: { lte: new Date(startDate) } },
              { endTime: { gte: new Date(endDate) } }
            ]
          }
        ];
      }
      
      // Filter berdasarkan user
      if (userId) {
        where.OR = [
          { userId },
          {
            participants: {
              some: {
                userId
              }
            }
          }
        ];
      }
      
      // Filter berdasarkan tipe
      if (type) {
        where.type = type;
      }
      
      const schedules = await prisma.schedule.findMany({
        where,
        orderBy: {
          startTime: 'asc'
        },
        skip: offset,
        take: limit,
        include: {
          user: true,
          appointment: true,
          participants: {
            include: {
              user: true
            }
          },
          creator: true
        }
      });
      
      // Hitung total jadwal
      const total = await prisma.schedule.count({
        where
      });
      
      return {
        schedules,
        total,
        hasMore: offset + schedules.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      // Filter berdasarkan range tanggal
      if (startDate && endDate) {
        where[Op.or] = [
          // Event yang dimulai dalam rentang waktu
          {
            startTime: {
              [Op.between]: [new Date(startDate), new Date(endDate)]
            }
          },
          // Event yang berakhir dalam rentang waktu
          {
            endTime: {
              [Op.between]: [new Date(startDate), new Date(endDate)]
            }
          },
          // Event yang melingkupi rentang waktu
          {
            [Op.and]: [
              { startTime: { [Op.lte]: new Date(startDate) } },
              { endTime: { [Op.gte]: new Date(endDate) } }
            ]
          }
        ];
      }
      
      // Filter berdasarkan tipe
      if (type) {
        where.type = type;
      }
      
      // Buat query dasar
      const query = {
        where,
        order: [['startTime', 'ASC']],
        limit,
        offset,
        include: [
          { 
            model: db.User, 
            as: 'user'
          },
          { 
            model: db.Appointment
          },
          { 
            model: db.ScheduleParticipant,
            as: 'participants',
            include: [{ model: db.User }]
          },
          { 
            model: db.User, 
            as: 'creator'
          }
        ],
        distinct: true
      };
      
      // Jika filter berdasarkan user, kita perlu query yang lebih kompleks
      let schedules, total;
      
      if (userId) {
        // Kita perlu dua query terpisah untuk mendapatkan jadwal yang dimiliki user
        // dan jadwal di mana user sebagai participant
        const ownedSchedules = await db.Schedule.findAll({
          ...query,
          where: {
            ...where,
            userId
          }
        });
        
        const participatingSchedules = await db.Schedule.findAll({
          ...query,
          include: [
            ...query.include,
            { 
              model: db.ScheduleParticipant,
              as: 'participants',
              where: { userId },
              required: true,
              include: [{ model: db.User }]
            }
          ]
        });
        
        // Gabungkan hasil dan hilangkan duplikat
        const allSchedules = [...ownedSchedules, ...participatingSchedules];
        const uniqueIds = new Set();
        schedules = allSchedules.filter(schedule => {
          if (uniqueIds.has(schedule.id)) {
            return false;
          }
          uniqueIds.add(schedule.id);
          return true;
        });
        
        // Hitung total untuk penggunaan pagination
        total = schedules.length;
      } else {
        // Query normal tanpa filter user
        schedules = await db.Schedule.findAll(query);
        total = await db.Schedule.count({ where });
      }
      
      return {
        schedules,
        total,
        hasMore: offset + schedules.length < total
      };
    }
  );
};

// Mendapatkan jadwal berdasarkan ID
const getScheduleById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.schedule.findFirst({
        where: { 
          id,
          tenantId
        },
        include: {
          user: true,
          appointment: {
            include: {
              customer: true,
              doctor: true
            }
          },
          participants: {
            include: {
              user: true
            }
          },
          creator: true
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Schedule.findOne({
        where: { 
          id,
          tenantId
        },
        include: [
          { 
            model: db.User, 
            as: 'user'
          },
          { 
            model: db.Appointment,
            include: [
              { model: db.Customer },
              { model: db.User, as: 'doctor' }
            ]
          },
          { 
            model: db.ScheduleParticipant,
            as: 'participants',
            include: [{ model: db.User }]
          },
          { 
            model: db.User, 
            as: 'creator'
          }
        ]
      });
    }
  );
};

// Membuat jadwal baru
const createSchedule = async (scheduleData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const { participants, appointment, ...scheduleDetails } = scheduleData;
      
      return prisma.$transaction(async (prismaClient) => {
        // Buat jadwal
        const schedule = await prismaClient.schedule.create({
          data: scheduleDetails
        });
        
        // Jika ada peserta, tambahkan ke tabel participants
        if (participants && participants.length > 0) {
          await prismaClient.scheduleParticipant.createMany({
            data: participants.map(p => ({
              ...p,
              scheduleId: schedule.id,
              tenantId: schedule.tenantId
            }))
          });
        }
        
        // Jika ini jadwal untuk appointment, buat appointment
        if (appointment) {
          await prismaClient.appointment.create({
            data: {
              ...appointment,
              scheduleId: schedule.id,
              tenantId: schedule.tenantId
            }
          });
        }
        
        // Ambil jadwal lengkap dengan relasi
        return prismaClient.schedule.findUnique({
          where: { id: schedule.id },
          include: {
            user: true,
            appointment: true,
            participants: {
              include: {
                user: true
              }
            },
            creator: true
          }
        });
      });
    },
    
    // Sequelize implementation
    async () => {
      const { participants, appointment, ...scheduleDetails } = scheduleData;
      
      return db.sequelize.transaction(async (transaction) => {
        // Buat jadwal
        const schedule = await db.Schedule.create(scheduleDetails, { transaction });
        
        // Jika ada peserta, tambahkan ke tabel participants
        if (participants && participants.length > 0) {
          await db.ScheduleParticipant.bulkCreate(
            participants.map(p => ({
              ...p,
              scheduleId: schedule.id,
              tenantId: schedule.tenantId
            })),
            { transaction }
          );
        }
        
        // Jika ini jadwal untuk appointment, buat appointment
        if (appointment) {
          await db.Appointment.create(
            {
              ...appointment,
              scheduleId: schedule.id,
              tenantId: schedule.tenantId
            },
            { transaction }
          );
        }
        
        // Ambil jadwal lengkap dengan relasi
        return db.Schedule.findByPk(schedule.id, {
          include: [
            { 
              model: db.User, 
              as: 'user'
            },
            { 
              model: db.Appointment
            },
            { 
              model: db.ScheduleParticipant,
              as: 'participants',
              include: [{ model: db.User }]
            },
            { 
              model: db.User, 
              as: 'creator'
            }
          ],
          transaction
        });
      });
    }
  );
};

// Mengupdate jadwal
const updateSchedule = async (id, updateData, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const { participants, appointment, ...scheduleDetails } = updateData;
      
      return prisma.$transaction(async (prismaClient) => {
        // Update jadwal
        const schedule = await prismaClient.schedule.update({
          where: { id, tenantId },
          data: scheduleDetails
        });
        
        // Jika ada peserta, update tabel participants
        if (participants) {
          // Hapus peserta yang ada
          await prismaClient.scheduleParticipant.deleteMany({
            where: { scheduleId: id }
          });
          
          // Tambahkan peserta baru
          if (participants.length > 0) {
            await prismaClient.scheduleParticipant.createMany({
              data: participants.map(p => ({
                ...p,
                scheduleId: id,
                tenantId: schedule.tenantId
              }))
            });
          }
        }
        
        // Jika ada appointment, update appointment
        if (appointment) {
          const existingAppointment = await prismaClient.appointment.findFirst({
            where: { scheduleId: id }
          });
          
          if (existingAppointment) {
            await prismaClient.appointment.update({
              where: { id: existingAppointment.id },
              data: appointment
            });
          } else {
            await prismaClient.appointment.create({
              data: {
                ...appointment,
                scheduleId: id,
                tenantId: schedule.tenantId
              }
            });
          }
        }
        
        // Ambil jadwal lengkap dengan relasi
        return prismaClient.schedule.findUnique({
          where: { id },
          include: {
            user: true,
            appointment: true,
            participants: {
              include: {
                user: true
              }
            },
            creator: true
          }
        });
      });
    },
    
    // Sequelize implementation
    async () => {
      const { participants, appointment, ...scheduleDetails } = updateData;
      
      return db.sequelize.transaction(async (transaction) => {
        // Update jadwal
        await db.Schedule.update(scheduleDetails, {
          where: { id, tenantId },
          transaction
        });
        
        // Jika ada peserta, update tabel participants
        if (participants) {
          // Hapus peserta yang ada
          await db.ScheduleParticipant.destroy({
            where: { scheduleId: id },
            transaction
          });
          
          // Tambahkan peserta baru
          if (participants.length > 0) {
            await db.ScheduleParticipant.bulkCreate(
              participants.map(p => ({
                ...p,
                scheduleId: id,
                tenantId
              })),
              { transaction }
            );
          }
        }
        
        // Jika ada appointment, update appointment
        if (appointment) {
          const existingAppointment = await db.Appointment.findOne({
            where: { scheduleId: id },
            transaction
          });
          
          if (existingAppointment) {
            await db.Appointment.update(appointment, {
              where: { id: existingAppointment.id },
              transaction
            });
          } else {
            await db.Appointment.create(
              {
                ...appointment,
                scheduleId: id,
                tenantId
              },
              { transaction }
            );
          }
        }
        
        // Ambil jadwal lengkap dengan relasi
        return db.Schedule.findByPk(id, {
          include: [
            { 
              model: db.User, 
              as: 'user'
            },
            { 
              model: db.Appointment
            },
            { 
              model: db.ScheduleParticipant,
              as: 'participants',
              include: [{ model: db.User }]
            },
            { 
              model: db.User, 
              as: 'creator'
            }
          ],
          transaction
        });
      });
    }
  );
};

// Menghapus jadwal
const deleteSchedule = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.$transaction(async (prismaClient) => {
        // Hapus peserta terkait
        await prismaClient.scheduleParticipant.deleteMany({
          where: { scheduleId: id }
        });
        
        // Hapus appointment terkait
        await prismaClient.appointment.deleteMany({
          where: { scheduleId: id }
        });
        
        // Hapus jadwal
        return prismaClient.schedule.delete({
          where: { id, tenantId }
        });
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.sequelize.transaction(async (transaction) => {
        // Schedule.destroy akan otomatis menghapus relasi melalui cascading delete
        // jika FK constraint diatur dengan onDelete: CASCADE
        const schedule = await db.Schedule.findOne({
          where: { id, tenantId },
          transaction
        });
        
        if (!schedule) {
          throw new Error('Schedule not found');
        }
        
        await schedule.destroy({ transaction });
        
        return schedule;
      });
    }
  );
};

// Mendapatkan statistik jadwal
const getScheduleStatistics = async (tenantId, period = 'week') => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Tentukan rentang waktu
      const now = new Date();
      const startOfPeriod = new Date();
      
      if (period === 'week') {
        startOfPeriod.setDate(now.getDate() - 7);
      } else if (period === 'month') {
        startOfPeriod.setMonth(now.getMonth() - 1);
      } else {
        startOfPeriod.setFullYear(now.getFullYear() - 1);
      }
      
      // Total jadwal dalam periode
      const totalSchedulesQuery = prisma.schedule.count({
        where: {
          tenantId,
          startTime: {
            gte: startOfPeriod
          }
        }
      });
      
      // Jadwal yang akan datang
      const upcomingSchedulesQuery = prisma.schedule.count({
        where: {
          tenantId,
          startTime: {
            gte: now
          }
        }
      });
      
      // Appointment yang akan datang
      const upcomingAppointmentsQuery = prisma.appointment.count({
        where: {
          tenantId,
          schedule: {
            startTime: {
              gte: now
            }
          }
        }
      });
      
      // Jadwal berdasarkan tipe
      const schedulesByTypeQuery = prisma.schedule.groupBy({
        by: ['type'],
        where: {
          tenantId,
          startTime: {
            gte: startOfPeriod
          }
        },
        _count: true
      });
      
      const [
        totalSchedules,
        upcomingSchedules,
        upcomingAppointments,
        schedulesByType
      ] = await Promise.all([
        totalSchedulesQuery,
        upcomingSchedulesQuery,
        upcomingAppointmentsQuery,
        schedulesByTypeQuery
      ]);
      
      // Format type statistics
      const typeStats = schedulesByType.reduce((acc, item) => {
        acc[item.type.toLowerCase()] = item._count;
        return acc;
      }, {});
      
      return {
        totalSchedules,
        upcomingSchedules,
        upcomingAppointments,
        typeStats
      };
    },
    
    // Sequelize implementation
    async () => {
      // Tentukan rentang waktu
      const now = new Date();
      const startOfPeriod = new Date();
      
      if (period === 'week') {
        startOfPeriod.setDate(now.getDate() - 7);
      } else if (period === 'month') {
        startOfPeriod.setMonth(now.getMonth() - 1);
      } else {
        startOfPeriod.setFullYear(now.getFullYear() - 1);
      }
      
      // Total jadwal dalam periode
      const totalSchedulesQuery = db.Schedule.count({
        where: {
          tenantId,
          startTime: {
            [Op.gte]: startOfPeriod
          }
        }
      });
      
      // Jadwal yang akan datang
      const upcomingSchedulesQuery = db.Schedule.count({
        where: {
          tenantId,
          startTime: {
            [Op.gte]: now
          }
        }
      });
      
      // Appointment yang akan datang
      const upcomingAppointmentsQuery = db.Appointment.count({
        where: {
          tenantId
        },
        include: [
          {
            model: db.Schedule,
            where: {
              startTime: {
                [Op.gte]: now
              }
            },
            required: true
          }
        ]
      });
      
      // Jadwal berdasarkan tipe
      const schedulesByTypeQuery = db.Schedule.findAll({
        attributes: [
          'type',
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
        ],
        where: {
          tenantId,
          startTime: {
            [Op.gte]: startOfPeriod
          }
        },
        group: ['type']
      });
      
      const [
        totalSchedules,
        upcomingSchedules,
        upcomingAppointments,
        schedulesByType
      ] = await Promise.all([
        totalSchedulesQuery,
        upcomingSchedulesQuery,
        upcomingAppointmentsQuery,
        schedulesByTypeQuery
      ]);
      
      // Format type statistics
      const typeStats = schedulesByType.reduce((acc, item) => {
        acc[item.type.toLowerCase()] = parseInt(item.getDataValue('count'));
        return acc;
      }, {});
      
      return {
        totalSchedules,
        upcomingSchedules,
        upcomingAppointments,
        typeStats
      };
    }
  );
};

// Mendapatkan daftar jadwal user
const getUserSchedules = async (userId, tenantId, startDate, endDate, limit = 10, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { 
        tenantId,
        OR: [
          { userId },
          {
            participants: {
              some: {
                userId
              }
            }
          }
        ]
      };
      
      // Filter berdasarkan range tanggal
      if (startDate && endDate) {
        where.AND = [
          {
            OR: [
              // Event yang dimulai dalam rentang waktu
              {
                startTime: {
                  gte: new Date(startDate),
                  lte: new Date(endDate)
                }
              },
              // Event yang berakhir dalam rentang waktu
              {
                endTime: {
                  gte: new Date(startDate),
                  lte: new Date(endDate)
                }
              },
              // Event yang melingkupi rentang waktu
              {
                AND: [
                  { startTime: { lte: new Date(startDate) } },
                  { endTime: { gte: new Date(endDate) } }
                ]
              }
            ]
          }
        ];
      }
      
      const schedules = await prisma.schedule.findMany({
        where,
        orderBy: {
          startTime: 'asc'
        },
        skip: offset,
        take: limit,
        include: {
          user: true,
          appointment: true,
          participants: {
            include: {
              user: true
            }
          },
          creator: true
        }
      });
      
      // Hitung total jadwal
      const total = await prisma.schedule.count({
        where
      });
      
      return {
        schedules,
        total,
        hasMore: offset + schedules.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      // Mendapatkan jadwal di mana user adalah pemilik
      const ownedSchedulesQuery = db.Schedule.findAll({
        where: {
          tenantId,
          userId
        },
        order: [['startTime', 'ASC']],
        include: [
          { 
            model: db.User, 
            as: 'user'
          },
          { 
            model: db.Appointment
          },
          { 
            model: db.ScheduleParticipant,
            as: 'participants',
            include: [{ model: db.User }]
          },
          { 
            model: db.User, 
            as: 'creator'
          }
        ]
      });
      
      // Mendapatkan jadwal di mana user adalah peserta
      const participatingSchedulesQuery = db.Schedule.findAll({
        where: {
          tenantId
        },
        include: [
          { 
            model: db.User, 
            as: 'user'
          },
          { 
            model: db.Appointment
          },
          { 
            model: db.ScheduleParticipant,
            as: 'participants',
            where: {
              userId
            },
            required: true,
            include: [{ model: db.User }]
          },
          { 
            model: db.User, 
            as: 'creator'
          }
        ],
        order: [['startTime', 'ASC']]
      });
      
      const [ownedSchedules, participatingSchedules] = await Promise.all([
        ownedSchedulesQuery,
        participatingSchedulesQuery
      ]);
      
      // Gabungkan hasil dan hilangkan duplikat
      const allSchedules = [...ownedSchedules, ...participatingSchedules];
      const uniqueIds = new Set();
      const schedules = allSchedules.filter(schedule => {
        if (uniqueIds.has(schedule.id)) {
          return false;
        }
        uniqueIds.add(schedule.id);
        return true;
      });
      
      // Filter berdasarkan range tanggal jika diperlukan
      let filteredSchedules = schedules;
      if (startDate && endDate) {
        const startDateTime = new Date(startDate);
        const endDateTime = new Date(endDate);
        
        filteredSchedules = schedules.filter(schedule => {
          const scheduleStart = new Date(schedule.startTime);
          const scheduleEnd = new Date(schedule.endTime);
          
          return (
            // Event yang dimulai dalam rentang waktu
            (scheduleStart >= startDateTime && scheduleStart <= endDateTime) ||
            // Event yang berakhir dalam rentang waktu
            (scheduleEnd >= startDateTime && scheduleEnd <= endDateTime) ||
            // Event yang melingkupi rentang waktu
            (scheduleStart <= startDateTime && scheduleEnd >= endDateTime)
          );
        });
      }
      
      // Sort berdasarkan start time
      filteredSchedules.sort((a, b) => {
        return new Date(a.startTime) - new Date(b.startTime);
      });
      
      // Apply pagination
      const paginatedSchedules = filteredSchedules.slice(offset, offset + limit);
      
      return {
        schedules: paginatedSchedules,
        total: filteredSchedules.length,
        hasMore: offset + limit < filteredSchedules.length
      };
    }
  );
};

// Mendapatkan daftar permintaan pertukaran jadwal
const getScheduleExchanges = async (tenantId, status = null, userId = null, limit = 100, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      // Filter berdasarkan user (requester atau requestee)
      if (userId) {
        where.OR = [
          { requesterId: userId },
          { requesteeId: userId }
        ];
      }
      
      const exchanges = await prisma.scheduleExchange.findMany({
        where,
        orderBy: [
          { status: 'asc' },
          { createdAt: 'desc' }
        ],
        skip: offset,
        take: limit,
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      // Hitung total pertukaran jadwal
      const total = await prisma.scheduleExchange.count({
        where
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenant_id: tenantId };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      // Filter berdasarkan user (requester atau requestee)
      if (userId) {
        where[Op.or] = [
          { requester_id: userId },
          { requestee_id: userId }
        ];
      }
      
      const { rows: exchanges, count: total } = await db.ScheduleExchange.findAndCountAll({
        where,
        order: [
          ['status', 'ASC'],
          ['created_at', 'DESC']
        ],
        limit,
        offset,
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    }
  );
};

// Mendapatkan detail permintaan pertukaran jadwal berdasarkan ID
const getScheduleExchangeById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const exchange = await prisma.scheduleExchange.findFirst({
        where: {
          id,
          tenantId
        },
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      if (!exchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      return exchange;
    },
    
    // Sequelize implementation
    async () => {
      const exchange = await db.ScheduleExchange.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      if (!exchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      return exchange;
    }
  );
};

// Membuat permintaan pertukaran jadwal baru
const createScheduleExchange = async (exchangeData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const { originalScheduleId, proposedScheduleId, requesterId, requesteeId, reason, notes, tenantId } = exchangeData;
      
      // Validasi jadwal asli
      const originalSchedule = await prisma.schedule.findUnique({
        where: { id: originalScheduleId }
      });
      
      if (!originalSchedule) {
        throw new Error(`Original schedule with ID ${originalScheduleId} not found`);
      }
      
      // Validasi jadwal yang diusulkan (jika ada)
      if (proposedScheduleId) {
        const proposedSchedule = await prisma.schedule.findUnique({
          where: { id: proposedScheduleId }
        });
        
        if (!proposedSchedule) {
          throw new Error(`Proposed schedule with ID ${proposedScheduleId} not found`);
        }
      }
      
      // Buat permintaan pertukaran jadwal
      const exchange = await prisma.scheduleExchange.create({
        data: {
          requester: { connect: { id: requesterId } },
          requestee: { connect: { id: requesteeId } },
          originalSchedule: { connect: { id: originalScheduleId } },
          ...(proposedScheduleId ? { proposedSchedule: { connect: { id: proposedScheduleId } } } : {}),
          status: 'PENDING',
          reason,
          notes,
          tenant: { connect: { id: tenantId } }
        },
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      return exchange;
    },
    
    // Sequelize implementation
    async () => {
      const { originalScheduleId, proposedScheduleId, requesterId, requesteeId, reason, notes, tenantId } = exchangeData;
      
      // Validasi jadwal asli
      const originalSchedule = await db.Schedule.findByPk(originalScheduleId);
      
      if (!originalSchedule) {
        throw new Error(`Original schedule with ID ${originalScheduleId} not found`);
      }
      
      // Validasi jadwal yang diusulkan (jika ada)
      if (proposedScheduleId) {
        const proposedSchedule = await db.Schedule.findByPk(proposedScheduleId);
        
        if (!proposedSchedule) {
          throw new Error(`Proposed schedule with ID ${proposedScheduleId} not found`);
        }
      }
      
      // Buat permintaan pertukaran jadwal
      const exchange = await db.ScheduleExchange.create({
        requester_id: requesterId,
        requestee_id: requesteeId,
        original_schedule_id: originalScheduleId,
        proposed_schedule_id: proposedScheduleId || null,
        status: 'PENDING',
        reason,
        notes,
        tenant_id: tenantId
      });
      
      // Ambil data lengkap termasuk relasi
      const completeExchange = await db.ScheduleExchange.findByPk(exchange.id, {
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      return completeExchange;
    }
  );
};

// Memperbarui status permintaan pertukaran jadwal
const updateScheduleExchangeStatus = async (id, tenantId, { status, rejectionReason = null }) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Cek apakah pertukaran jadwal ada
      const existingExchange = await prisma.scheduleExchange.findFirst({
        where: { id, tenantId }
      });
      
      if (!existingExchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      // Periksa apakah status valid
      if (!['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
        throw new Error(`Invalid status: ${status}`);
      }
      
      // Update data berdasarkan status
      const updateData = { status };
      
      if (status === 'APPROVED') {
        updateData.approvedAt = new Date();
      } else if (status === 'REJECTED') {
        updateData.rejectedAt = new Date();
        updateData.rejectionReason = rejectionReason;
      }
      
      // Update pertukaran jadwal
      const exchange = await prisma.scheduleExchange.update({
        where: { id },
        data: updateData,
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      return exchange;
    },
    
    // Sequelize implementation
    async () => {
      // Cek apakah pertukaran jadwal ada
      const existingExchange = await db.ScheduleExchange.findOne({
        where: { id, tenant_id: tenantId }
      });
      
      if (!existingExchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      // Periksa apakah status valid
      if (!['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
        throw new Error(`Invalid status: ${status}`);
      }
      
      // Update data berdasarkan status
      const updateData = { status };
      
      if (status === 'APPROVED') {
        updateData.approved_at = new Date();
      } else if (status === 'REJECTED') {
        updateData.rejected_at = new Date();
        updateData.rejection_reason = rejectionReason;
      }
      
      // Update pertukaran jadwal
      await existingExchange.update(updateData);
      
      // Ambil data lengkap termasuk relasi
      const exchange = await db.ScheduleExchange.findByPk(id, {
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      return exchange;
    }
  );
};

// Menghapus permintaan pertukaran jadwal
const deleteScheduleExchange = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Cek apakah pertukaran jadwal ada
      const existingExchange = await prisma.scheduleExchange.findFirst({
        where: { id, tenantId }
      });
      
      if (!existingExchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      // Hapus pertukaran jadwal
      await prisma.scheduleExchange.delete({
        where: { id }
      });
      
      return { success: true, message: `Schedule exchange with ID ${id} has been deleted` };
    },
    
    // Sequelize implementation
    async () => {
      // Cek apakah pertukaran jadwal ada
      const existingExchange = await db.ScheduleExchange.findOne({
        where: { id, tenant_id: tenantId }
      });
      
      if (!existingExchange) {
        throw new Error(`Schedule exchange with ID ${id} not found`);
      }
      
      // Hapus pertukaran jadwal
      await existingExchange.destroy();
      
      return { success: true, message: `Schedule exchange with ID ${id} has been deleted` };
    }
  );
};

// Mendapatkan statistik pertukaran jadwal
const getScheduleExchangeStatistics = async (tenantId, period = 'month') => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Tentukan periode waktu
      let startDate = new Date();
      const endDate = new Date();
      
      switch (period) {
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'quarter':
          startDate.setMonth(startDate.getMonth() - 3);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setMonth(startDate.getMonth() - 1); // Default: 1 bulan
      }
      
      // Hitung jumlah pertukaran jadwal berdasarkan status
      const [pending, approved, rejected, cancelled, total] = await Promise.all([
        prisma.scheduleExchange.count({
          where: {
            tenantId,
            status: 'PENDING',
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        prisma.scheduleExchange.count({
          where: {
            tenantId,
            status: 'APPROVED',
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        prisma.scheduleExchange.count({
          where: {
            tenantId,
            status: 'REJECTED',
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        prisma.scheduleExchange.count({
          where: {
            tenantId,
            status: 'CANCELLED',
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        }),
        prisma.scheduleExchange.count({
          where: {
            tenantId,
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        })
      ]);
      
      return {
        period,
        startDate,
        endDate,
        pending,
        approved,
        rejected,
        cancelled,
        total,
        approvalRate: total > 0 ? (approved / total) * 100 : 0
      };
    },
    
    // Sequelize implementation
    async () => {
      // Tentukan periode waktu
      let startDate = new Date();
      const endDate = new Date();
      
      switch (period) {
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'quarter':
          startDate.setMonth(startDate.getMonth() - 3);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setMonth(startDate.getMonth() - 1); // Default: 1 bulan
      }
      
      // Kriteria waktu umum
      const timeWhere = {
        created_at: {
          [Op.gte]: startDate,
          [Op.lte]: endDate
        }
      };
      
      // Hitung jumlah pertukaran jadwal berdasarkan status
      const [pending, approved, rejected, cancelled, total] = await Promise.all([
        db.ScheduleExchange.count({
          where: {
            tenant_id: tenantId,
            status: 'PENDING',
            ...timeWhere
          }
        }),
        db.ScheduleExchange.count({
          where: {
            tenant_id: tenantId,
            status: 'APPROVED',
            ...timeWhere
          }
        }),
        db.ScheduleExchange.count({
          where: {
            tenant_id: tenantId,
            status: 'REJECTED',
            ...timeWhere
          }
        }),
        db.ScheduleExchange.count({
          where: {
            tenant_id: tenantId,
            status: 'CANCELLED',
            ...timeWhere
          }
        }),
        db.ScheduleExchange.count({
          where: {
            tenant_id: tenantId,
            ...timeWhere
          }
        })
      ]);
      
      return {
        period,
        startDate,
        endDate,
        pending,
        approved,
        rejected,
        cancelled,
        total,
        approvalRate: total > 0 ? (approved / total) * 100 : 0
      };
    }
  );
};

// Mendapatkan daftar permintaan pertukaran jadwal untuk seorang user (sebagai requester)
const getUserScheduleExchangeRequests = async (userId, tenantId, status = null, limit = 100, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = {
        tenantId,
        requesterId: userId
      };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      const exchanges = await prisma.scheduleExchange.findMany({
        where,
        orderBy: [
          { status: 'asc' },
          { createdAt: 'desc' }
        ],
        skip: offset,
        take: limit,
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      // Hitung total pertukaran jadwal
      const total = await prisma.scheduleExchange.count({
        where
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      const where = {
        tenant_id: tenantId,
        requester_id: userId
      };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      const { rows: exchanges, count: total } = await db.ScheduleExchange.findAndCountAll({
        where,
        order: [
          ['status', 'ASC'],
          ['created_at', 'DESC']
        ],
        limit,
        offset,
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    }
  );
};

// Mendapatkan daftar permintaan pertukaran jadwal untuk seorang user (sebagai requestee)
const getUserScheduleExchangeResponses = async (userId, tenantId, status = null, limit = 100, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = {
        tenantId,
        requesteeId: userId
      };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      const exchanges = await prisma.scheduleExchange.findMany({
        where,
        orderBy: [
          { status: 'asc' },
          { createdAt: 'desc' }
        ],
        skip: offset,
        take: limit,
        include: {
          requester: true,
          requestee: true,
          originalSchedule: true,
          proposedSchedule: true
        }
      });
      
      // Hitung total pertukaran jadwal
      const total = await prisma.scheduleExchange.count({
        where
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      const where = {
        tenant_id: tenantId,
        requestee_id: userId
      };
      
      // Filter berdasarkan status
      if (status) {
        where.status = status;
      }
      
      const { rows: exchanges, count: total } = await db.ScheduleExchange.findAndCountAll({
        where,
        order: [
          ['status', 'ASC'],
          ['created_at', 'DESC']
        ],
        limit,
        offset,
        include: [
          {
            model: db.User,
            as: 'requester'
          },
          {
            model: db.User,
            as: 'requestee'
          },
          {
            model: db.Schedule,
            as: 'originalSchedule'
          },
          {
            model: db.Schedule,
            as: 'proposedSchedule'
          }
        ]
      });
      
      return {
        exchanges,
        total,
        hasMore: offset + exchanges.length < total
      };
    }
  );
};

// Ekspor semua fungsi
module.exports = {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getScheduleStatistics,
  getUserSchedules,
  // Fungsi untuk pertukaran jadwal
  getScheduleExchanges,
  getScheduleExchangeById,
  createScheduleExchange,
  updateScheduleExchangeStatus,
  deleteScheduleExchange,
  getScheduleExchangeStatistics,
  getUserScheduleExchangeRequests,
  getUserScheduleExchangeResponses
};
