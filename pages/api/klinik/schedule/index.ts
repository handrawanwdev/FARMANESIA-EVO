import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import scheduleCache from '../../../../lib/caching/schedule-cache';

interface DoctorInfo {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  specialty?: string;
  phone?: string;
}

interface ScheduleWithDoctor {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  doctorInfo: DoctorInfo;
  [key: string]: any;
}

interface ScheduleFilter {
  tenantId: string;
  type: string;
  OR?: any[];
  userId?: string;
  [key: string]: any;
}

const prisma = new PrismaClient();

/**
 * Handler untuk API Jadwal Dokter Klinik
 * Mengimplementasikan endpoint yang terintegrasi dengan Schedule API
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
    console.error('Error handling klinik schedule request:', err);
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
    doctor_id, 
    type = 'DOCTOR',
    limit = 100, 
    offset = 0,
    statistics = '',
    bypass_cache = 'false'
  } = req.query;
  
  const useCache = bypass_cache !== 'true';

  // Jika meminta statistik jadwal klinik
  if (statistics === 'true') {
    // Check cache first
    if (useCache) {
      const cachedStatistics = scheduleCache.getStatistics(tenantId);
      if (cachedStatistics) {
        return res.status(200).json({
          ...cachedStatistics,
          success: true,
          fromCache: true
        });
      }
    }
    
    // Get statistics from database
    const currentDate = new Date();
    
    const totalSchedules = await prisma.schedule.count({
      where: {
        tenantId,
        type: 'DOCTOR'
      }
    });
    
    const upcomingSchedules = await prisma.schedule.count({
      where: {
        tenantId,
        type: 'DOCTOR',
        startTime: {
          gte: currentDate
        }
      }
    });
    
    // Count upcoming appointments
    const upcomingAppointments = await prisma.appointment.count({
      where: {
        schedule: {
          tenantId,
          startTime: {
            gte: currentDate
          }
        }
      }
    });
    
    // Get doctors who have schedules
    const doctorsWithSchedule = await prisma.user.count({
      where: {
        schedule: {
          some: {
            tenantId,
            type: 'DOCTOR'
          }
        },
        tenantId
      }
    });
    
    const statisticsData = {
      totalSchedules,
      upcomingSchedules,
      upcomingAppointments,
      doctorsWithSchedule,
      success: true,
      adapter: 'prisma',
      module: 'klinik'
    };
    
    // Store in cache
    if (useCache) {
      scheduleCache.setStatistics(tenantId, statisticsData);
    }
    
    return res.status(200).json(statisticsData);
  }

  // Jika meminta jadwal spesifik berdasarkan ID
  if (id) {
    // Check cache first
    if (useCache) {
      const cachedSchedule = scheduleCache.getSchedule(tenantId, id as string);
      if (cachedSchedule) {
        return res.status(200).json({
          schedule: cachedSchedule,
          success: true,
          adapter: 'prisma',
          module: 'klinik',
          fromCache: true
        });
      }
    }
    
    const schedule = await prisma.schedule.findFirst({
      where: { 
        id: id as string,
        tenantId,
        type: 'DOCTOR'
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
    
    // Store in cache for future use
    if (useCache && schedule) {
      scheduleCache.setSchedule(tenantId, id as string, schedule);
    }
    
    return res.status(200).json({
      schedule,
      success: true,
      adapter: 'prisma',
      module: 'klinik'
    });
  }

  // Filter berdasarkan range tanggal
  const where: ScheduleFilter = {
    tenantId,
    type: 'DOCTOR'
  };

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
  
  // Filter berdasarkan doctor_id
  if (doctor_id) {
    where.userId = doctor_id as string;
  }
  
  const schedules = await prisma.schedule.findMany({
    where,
    orderBy: {
      startTime: 'asc'
    },
    skip: Number(offset),
    take: Number(limit),
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          profile: {
            select: {
              specialty: true,
              phone: true,
            }
          }
        }
      },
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
  
  // Format data untuk frontend
  const formattedSchedules = schedules.map((schedule: any) => {
    const doctor = schedule.user;
    return {
      ...schedule,
      doctorInfo: {
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        image: doctor.image,
        specialty: doctor.profile?.specialty || 'Umum',
        phone: doctor.profile?.phone || '',
      }
    };
  });
  
  // Hitung total jadwal
  const total = await prisma.schedule.count({
    where
  });
  
  // Create cache params
  const cacheParams = {
    start_date: start_date as string,
    end_date: end_date as string,
    doctor_id: doctor_id as string,
    limit: Number(limit),
    offset: Number(offset)
  };
  
  // Store in cache for future use
  if (useCache) {
    scheduleCache.setSchedules(tenantId, formattedSchedules as ScheduleWithDoctor[], cacheParams);
  }
  
  return res.status(200).json({
    schedules: formattedSchedules,
    total,
    hasMore: Number(offset) + schedules.length < total,
    success: true,
    adapter: 'prisma',
    module: 'klinik',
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
  const { bypass_cache = 'false' } = req.query;
  const useCache = bypass_cache !== 'true';
  const { doctorId, appointment, ...scheduleDetails } = req.body;
  
  // Tambahkan tenant ID, creator ID dan tipe
  const data = {
    ...scheduleDetails,
    tenantId,
    createdBy: userId,
    type: 'DOCTOR',
    userId: doctorId || scheduleDetails.userId
  };
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    const result = await prisma.$transaction(async (prismaClient: any) => {
      // Buat jadwal
      const schedule = await prismaClient.schedule.create({
        data
      });
      
      // Jika ini jadwal untuk appointment, buat appointment
      if (appointment) {
        await prismaClient.appointment.create({
          data: {
            ...appointment,
            scheduleId: schedule.id,
            tenantId,
            doctorId: doctorId || scheduleDetails.userId
          }
        });
      }
      
      // Ambil jadwal lengkap dengan relasi
      return prismaClient.schedule.findUnique({
        where: { id: schedule.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true,
              profile: {
                select: {
                  specialty: true,
                  phone: true,
                }
              }
            }
          },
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
    
    // Format data untuk frontend
    const formattedResult = {
      ...result,
      doctorInfo: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        image: result.user.image,
        specialty: result.user.profile?.specialty || 'Umum',
        phone: result.user.profile?.phone || '',
      }
    };
    
    // Invalidate cache after creating a new schedule
    if (useCache) {
      scheduleCache.invalidateSchedules(tenantId);
    }
    
    return res.status(201).json({
      schedule: formattedResult,
      success: true,
      adapter: 'prisma',
      module: 'klinik',
      message: 'Doctor schedule created successfully'
    });
  } catch (error: any) {
    console.error('Error creating doctor schedule:', error);
    return res.status(500).json({
      error: 'Failed to create doctor schedule',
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
  const { bypass_cache = 'false' } = req.query;
  const useCache = bypass_cache !== 'true';
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  const { doctorId, appointment, ...scheduleDetails } = req.body;
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    const result = await prisma.$transaction(async (prismaClient: any) => {
      // Update jadwal
      const schedule = await prismaClient.schedule.update({
        where: { id: id as string, tenantId, type: 'DOCTOR' },
        data: {
          ...scheduleDetails,
          userId: doctorId || scheduleDetails.userId || undefined
        }
      });
      
      // Jika ada appointment, update appointment
      if (appointment) {
        const existingAppointment = await prismaClient.appointment.findFirst({
          where: { scheduleId: id as string }
        });
        
        if (existingAppointment) {
          await prismaClient.appointment.update({
            where: { id: existingAppointment.id },
            data: {
              ...appointment,
              doctorId: doctorId || scheduleDetails.userId || existingAppointment.doctorId
            }
          });
        } else {
          await prismaClient.appointment.create({
            data: {
              ...appointment,
              scheduleId: id as string,
              tenantId,
              doctorId: doctorId || scheduleDetails.userId
            }
          });
        }
      }
      
      // Ambil jadwal lengkap dengan relasi
      return prismaClient.schedule.findUnique({
        where: { id: id as string },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true,
              profile: {
                select: {
                  specialty: true,
                  phone: true,
                }
              }
            }
          },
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
    
    // Format data untuk frontend
    const formattedResult = {
      ...result,
      doctorInfo: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        image: result.user.image,
        specialty: result.user.profile?.specialty || 'Umum',
        phone: result.user.profile?.phone || '',
      }
    };
    
    // Invalidate cache after updating a schedule
    if (useCache) {
      scheduleCache.invalidateSchedule(tenantId, id as string);
      scheduleCache.invalidateSchedules(tenantId);
    }
    
    return res.status(200).json({
      schedule: formattedResult,
      success: true,
      adapter: 'prisma',
      module: 'klinik',
      message: 'Doctor schedule updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating doctor schedule:', error);
    return res.status(500).json({
      error: 'Failed to update doctor schedule',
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
  const { bypass_cache = 'false' } = req.query;
  const useCache = bypass_cache !== 'true';
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  try {
    // Gunakan transaction untuk memastikan semua operasi berhasil atau gagal bersama
    await prisma.$transaction(async (prismaClient: any) => {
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
        where: { id: id as string, tenantId, type: 'DOCTOR' }
      });
    });
    
    // Invalidate cache after deleting a schedule
    if (useCache) {
      scheduleCache.invalidateSchedule(tenantId, id as string);
      scheduleCache.invalidateSchedules(tenantId);
    }
    
    return res.status(200).json({
      success: true,
      adapter: 'prisma',
      module: 'klinik',
      message: 'Doctor schedule deleted successfully'
    });
  } catch (error: any) {
    console.error('Error deleting doctor schedule:', error);
    return res.status(500).json({
      error: 'Failed to delete doctor schedule',
      message: error.message,
      success: false
    });
  }
}
