import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import { createMocks } from 'node-mocks-http';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import handler from '@/pages/api/klinik/schedule/index';

// Mock dependencies
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn(),
}));

jest.mock('@/lib/prisma', () => ({
  schedule: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  appointment: {
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  user: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
  $transaction: jest.fn((callback) => callback(prisma)),
}));

describe('/api/klinik/schedule API Endpoint', () => {
  const mockSession = {
    user: {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      role: 'ADMIN',
    },
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    tenantId: 'tenant-123',
  };

  const mockSchedules = [
    {
      id: 'schedule-1',
      userId: 'doctor-1',
      startTime: new Date('2025-09-01T08:00:00Z'),
      endTime: new Date('2025-09-01T16:00:00Z'),
      capacity: 8,
      location: 'Room 101',
      tenantId: 'tenant-123',
      createdAt: new Date(),
      updatedAt: new Date(),
      appointmentType: 'DOCTOR',
      isRecurring: false,
    },
    {
      id: 'schedule-2',
      userId: 'doctor-2',
      startTime: new Date('2025-09-02T09:00:00Z'),
      endTime: new Date('2025-09-02T17:00:00Z'),
      capacity: 10,
      location: 'Room 102',
      tenantId: 'tenant-123',
      createdAt: new Date(),
      updatedAt: new Date(),
      appointmentType: 'DOCTOR',
      isRecurring: false,
    },
  ];

  const mockDoctors = [
    {
      id: 'doctor-1',
      name: 'Dr. Jane Smith',
      email: 'jane.smith@example.com',
      role: 'DOCTOR',
      specialty: 'Pediatrician',
      phone: '1234567890',
      tenantId: 'tenant-123',
    },
    {
      id: 'doctor-2',
      name: 'Dr. John Doe',
      email: 'john.doe@example.com',
      role: 'DOCTOR',
      specialty: 'Cardiologist',
      phone: '0987654321',
      tenantId: 'tenant-123',
    },
  ];

  beforeAll(() => {
    // Configure the mock session to be returned by getServerSession
    (getServerSession as jest.Mock).mockResolvedValue(mockSession);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET method', () => {
    it('should return 401 if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);
      
      const { req, res } = createMocks({
        method: 'GET',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(401);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: false,
        error: 'Not authenticated',
      }));
    });

    it('should return all schedules for the tenant', async () => {
      (prisma.schedule.findMany as jest.Mock).mockResolvedValueOnce(mockSchedules);
      (prisma.user.findMany as jest.Mock).mockResolvedValueOnce(mockDoctors);
      
      const { req, res } = createMocks({
        method: 'GET',
        query: {},
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        schedules: expect.arrayContaining([
          expect.objectContaining({
            id: 'schedule-1',
          }),
          expect.objectContaining({
            id: 'schedule-2',
          }),
        ]),
      }));
      expect(prisma.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tenantId: 'tenant-123',
          }),
        })
      );
    });

    it('should filter schedules by date range', async () => {
      (prisma.schedule.findMany as jest.Mock).mockResolvedValueOnce([mockSchedules[0]]);
      (prisma.user.findMany as jest.Mock).mockResolvedValueOnce([mockDoctors[0]]);
      
      const { req, res } = createMocks({
        method: 'GET',
        query: {
          start_date: '2025-09-01',
          end_date: '2025-09-01',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        schedules: expect.arrayContaining([
          expect.objectContaining({
            id: 'schedule-1',
          }),
        ]),
      }));
      expect(prisma.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            startTime: {
              gte: expect.any(Date),
            },
            endTime: {
              lte: expect.any(Date),
            },
          }),
        })
      );
    });

    it('should filter schedules by doctor ID', async () => {
      (prisma.schedule.findMany as jest.Mock).mockResolvedValueOnce([mockSchedules[0]]);
      (prisma.user.findMany as jest.Mock).mockResolvedValueOnce([mockDoctors[0]]);
      
      const { req, res } = createMocks({
        method: 'GET',
        query: {
          doctor_id: 'doctor-1',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        schedules: expect.arrayContaining([
          expect.objectContaining({
            id: 'schedule-1',
          }),
        ]),
      }));
      expect(prisma.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'doctor-1',
          }),
        })
      );
    });

    it('should return statistics when requested', async () => {
      (prisma.schedule.count as jest.Mock).mockResolvedValueOnce(10); // Total schedules
      (prisma.schedule.count as jest.Mock).mockResolvedValueOnce(5); // Today's schedules
      (prisma.schedule.count as jest.Mock).mockResolvedValueOnce(3); // Upcoming schedules
      
      const { req, res } = createMocks({
        method: 'GET',
        query: {
          statistics: 'true',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        statistics: expect.objectContaining({
          total: 10,
          today: 5,
          upcoming: 3,
        }),
      }));
    });
  });

  describe('POST method', () => {
    it('should return 401 if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);
      
      const { req, res } = createMocks({
        method: 'POST',
        body: {},
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(401);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: false,
        error: 'Not authenticated',
      }));
    });

    it('should create a new schedule', async () => {
      const newSchedule = {
        userId: 'doctor-1',
        startTime: '2025-09-10T08:00:00Z',
        endTime: '2025-09-10T16:00:00Z',
        capacity: 8,
        location: 'Room 103',
        appointmentType: 'DOCTOR',
      };

      (prisma.schedule.create as jest.Mock).mockResolvedValueOnce({
        ...newSchedule,
        id: 'new-schedule',
        tenantId: 'tenant-123',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      
      const { req, res } = createMocks({
        method: 'POST',
        body: newSchedule,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(201);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        schedule: expect.objectContaining({
          id: 'new-schedule',
          userId: 'doctor-1',
        }),
      }));
      expect(prisma.schedule.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'doctor-1',
            tenantId: 'tenant-123',
          }),
        })
      );
    });

    it('should validate required fields', async () => {
      const invalidSchedule = {
        userId: 'doctor-1',
        // Missing startTime and endTime
        capacity: 8,
        location: 'Room 103',
      };
      
      const { req, res } = createMocks({
        method: 'POST',
        body: invalidSchedule,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: false,
        error: expect.stringContaining('Required fields missing'),
      }));
      expect(prisma.schedule.create).not.toHaveBeenCalled();
    });
  });

  describe('PUT method', () => {
    it('should update an existing schedule', async () => {
      const scheduleUpdate = {
        id: 'schedule-1',
        capacity: 12,
        location: 'Room 104 Updated',
      };

      (prisma.schedule.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockSchedules[0],
        ...scheduleUpdate,
      });
      
      (prisma.schedule.update as jest.Mock).mockResolvedValueOnce({
        ...mockSchedules[0],
        ...scheduleUpdate,
        updatedAt: new Date(),
      });
      
      const { req, res } = createMocks({
        method: 'PUT',
        body: scheduleUpdate,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        schedule: expect.objectContaining({
          id: 'schedule-1',
          capacity: 12,
          location: 'Room 104 Updated',
        }),
      }));
      expect(prisma.schedule.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'schedule-1' },
          data: expect.objectContaining({
            capacity: 12,
            location: 'Room 104 Updated',
          }),
        })
      );
    });

    it('should return 404 if schedule not found', async () => {
      (prisma.schedule.findUnique as jest.Mock).mockResolvedValueOnce(null);
      
      const { req, res } = createMocks({
        method: 'PUT',
        body: {
          id: 'non-existent-schedule',
          capacity: 12,
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(404);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: false,
        error: 'Schedule not found',
      }));
    });
  });

  describe('DELETE method', () => {
    it('should delete an existing schedule', async () => {
      (prisma.schedule.findUnique as jest.Mock).mockResolvedValueOnce(mockSchedules[0]);
      (prisma.schedule.delete as jest.Mock).mockResolvedValueOnce(mockSchedules[0]);
      (prisma.appointment.findMany as jest.Mock).mockResolvedValueOnce([]);
      
      const { req, res } = createMocks({
        method: 'DELETE',
        body: {
          id: 'schedule-1',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        message: expect.stringContaining('deleted'),
      }));
      expect(prisma.schedule.delete).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'schedule-1' },
        })
      );
    });

    it('should return 404 if schedule not found', async () => {
      (prisma.schedule.findUnique as jest.Mock).mockResolvedValueOnce(null);
      
      const { req, res } = createMocks({
        method: 'DELETE',
        body: {
          id: 'non-existent-schedule',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(404);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: false,
        error: 'Schedule not found',
      }));
    });

    it('should delete related appointments when force=true', async () => {
      (prisma.schedule.findUnique as jest.Mock).mockResolvedValueOnce(mockSchedules[0]);
      (prisma.appointment.findMany as jest.Mock).mockResolvedValueOnce([
        { id: 'appointment-1', scheduleId: 'schedule-1' },
        { id: 'appointment-2', scheduleId: 'schedule-1' },
      ]);
      (prisma.appointment.delete as jest.Mock).mockImplementation(() => Promise.resolve());
      (prisma.schedule.delete as jest.Mock).mockResolvedValueOnce(mockSchedules[0]);
      
      const { req, res } = createMocks({
        method: 'DELETE',
        body: {
          id: 'schedule-1',
          force: true,
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(JSON.parse(res._getData())).toEqual(expect.objectContaining({
        success: true,
        message: expect.stringContaining('deleted with all related appointments'),
      }));
      expect(prisma.appointment.delete).toHaveBeenCalledTimes(2);
      expect(prisma.schedule.delete).toHaveBeenCalled();
    });
  });
});
