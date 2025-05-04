import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

const prisma = new PrismaClient();

/**
 * Handler untuk API Schedule
 * Mengimplementasikan endpoint dengan Prisma
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    const userId = (session?.user as any)?.id;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Handle based on HTTP method
    if (req.method === 'GET') {
      return handleGetRequest(req, res, tenantId, userId);
    } else if (req.method === 'POST') {
      return handlePostRequest(req, res, tenantId, userId);
    } else if (req.method === 'PUT') {
      return handlePutRequest(req, res, tenantId, userId);
    } else if (req.method === 'DELETE') {
      return handleDeleteRequest(req, res, tenantId, userId);
    } else {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
  } catch (err: any) {
    console.error('Error handling schedule request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}

async function handleGetRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string
) {
  const { 
    id, 
    start_date, 
    end_date, 
    user_id, 
    type,
    limit = 100, 
    offset = 0, 
    statistics = '',
    my_schedules = ''
  } = req.query;

  // Jika meminta statistik jadwal
  if (statistics === 'true') {
    const period = req.query.period as string || 'week';
    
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
    
    return res.status(200).json({
      totalSchedules,
      upcomingSchedules,
      upcomingAppointments,
      typeStats,
      success: true,
      adapter: 'prisma'
    });
  }

  // Jika meminta jadwal untuk user yang sedang login
  if (my_schedules === 'true') {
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
    if (start_date && end_date) {
      where.OR = [
        // Event yang dimulai dalam rentang waktu
        {
          startTime: {
            gte: new Date(start_date as string),
            lte: new Date(end_date as string)
          }
        },
        // Event yang berakhir dalam rentang waktu
        {
          endTime: {
            gte: new Date(start_date as string),
            lte: new Date(end_date as string)
          }
        },
        // Event yang melingkupi rentang waktu
        {
          AND: [
            { startTime: { lte: new Date(start_date as string) } },
            { endTime: { gte: new Date(end_date as string) } }
          ]
        }
      ];
    }
    
    const schedules = await prisma.schedule.findMany({
      where,
      orderBy: {
        startTime: 'asc'
      },
      skip: Number(offset),
      take: Number(limit),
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
    
    return res.status(200).json({
      schedules,
      total,
      hasMore: Number(offset) + schedules.length < total,
      success: true,
      adapter: 'prisma',
      pagination: {
        limit: Number(limit),
        offset: Number(offset)
      }
    });
  }

  // Jika meminta jadwal spesifik berdasarkan ID
  if (id) {
    const schedule = await prisma.schedule.findFirst({
      where: { 
        id: id as string,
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
    
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    return res.status(200).json({
      schedule,
      success: true,
      adapter: 'prisma'
    });
  }

  // Jika meminta daftar jadwal
  const where = { tenantId };
  
  // Filter berdasarkan range tanggal
  if (start_date && end_date) {
    where.OR = [
      // Event yang dimulai dalam rentang waktu
      {
        startTime: {
          gte: new Date(start_date as string),
          lte: new Date(end_date as string)
        }
      },
      // Event yang berakhir dalam rentang waktu
      {
        endTime: {
          gte: new Date(start_date as string),
          lte: new Date(end_date as string)
        }
      },
      // Event yang melingkupi rentang waktu
      {
        AND: [
          { startTime: { lte: new Date(start_date as string) } },
          { endTime: { gte: new Date(end_date as string) } }
        ]
      }
    ];
  }
  
  // Filter berdasarkan user
  if (user_id) {
    where.OR = [
      { userId: user_id as string },
      {
        participants: {
          some: {
            userId: user_id as string
          }
        }
      }
    ];
  }
  
  // Filter berdasarkan tipe
  if (type) {
    where.type = type as string;
  }
  
  const schedules = await prisma.schedule.findMany({
    where,
    orderBy: {
      startTime: 'asc'
    },
    skip: Number(offset),
    take: Number(limit),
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
  
  return res.status(200).json({
    schedules,
    total,
    hasMore: Number(offset) + schedules.length < total,
    success: true,
    adapter: 'prisma',
    pagination: {
      limit: Number(limit),
      offset: Number(offset)
    }
  });
}

async function handlePostRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string
) {
  const { participants, appointment, ...scheduleDetails } = req.body;
  
  // Tambahkan tenant ID dan creator ID
  scheduleDetails.tenantId = tenantId;
  scheduleDetails.createdBy = userId;
  
  // Jika tidak ada userId di body, gunakan current user sebagai owner
  if (!scheduleDetails.userId) {
    scheduleDetails.userId = userId;
  }
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    const result = await prisma.$transaction(async (prismaClient) => {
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
            tenantId
          }))
        });
      }
      
      // Jika ini jadwal untuk appointment, buat appointment
      if (appointment) {
        await prismaClient.appointment.create({
          data: {
            ...appointment,
            scheduleId: schedule.id,
            tenantId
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
    
    return res.status(201).json({
      schedule: result,
      success: true,
      adapter: 'prisma',
      message: 'Schedule created successfully'
    });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return res.status(500).json({
      error: 'Failed to create schedule',
      message: error.message,
      success: false
    });
  }
}

async function handlePutRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string
) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  const { participants, appointment, ...scheduleDetails } = req.body;
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    const result = await prisma.$transaction(async (prismaClient) => {
      // Update jadwal
      const schedule = await prismaClient.schedule.update({
        where: { id: id as string, tenantId },
        data: scheduleDetails
      });
      
      // Jika ada peserta, update tabel participants
      if (participants) {
        // Hapus peserta yang ada
        await prismaClient.scheduleParticipant.deleteMany({
          where: { scheduleId: id as string }
        });
        
        // Tambahkan peserta baru
        if (participants.length > 0) {
          await prismaClient.scheduleParticipant.createMany({
            data: participants.map(p => ({
              ...p,
              scheduleId: id as string,
              tenantId
            }))
          });
        }
      }
      
      // Jika ada appointment, update appointment
      if (appointment) {
        const existingAppointment = await prismaClient.appointment.findFirst({
          where: { scheduleId: id as string }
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
              scheduleId: id as string,
              tenantId
            }
          });
        }
      }
      
      // Ambil jadwal lengkap dengan relasi
      return prismaClient.schedule.findUnique({
        where: { id: id as string },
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
    
    return res.status(200).json({
      schedule: result,
      success: true,
      adapter: 'prisma',
      message: 'Schedule updated successfully'
    });
  } catch (error) {
    console.error('Error updating schedule:', error);
    return res.status(500).json({
      error: 'Failed to update schedule',
      message: error.message,
      success: false
    });
  }
}

async function handleDeleteRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string
) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    await prisma.$transaction(async (prismaClient) => {
      // Hapus peserta terkait
      await prismaClient.scheduleParticipant.deleteMany({
        where: { scheduleId: id as string }
      });
      
      // Hapus appointment terkait
      await prismaClient.appointment.deleteMany({
        where: { scheduleId: id as string }
      });
      
      // Hapus jadwal
      await prismaClient.schedule.delete({
        where: { id: id as string, tenantId }
      });
    });
    
    return res.status(200).json({
      success: true,
      adapter: 'prisma',
      message: 'Schedule deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting schedule:', error);
    return res.status(500).json({
      error: 'Failed to delete schedule',
      message: error.message,
      success: false
    });
  }
}
