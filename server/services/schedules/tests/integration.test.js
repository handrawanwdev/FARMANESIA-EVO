const request = require('supertest');
const express = require('express');
const axios = require('axios');
const { expect } = require('chai');
const sinon = require('sinon');
const employeesRouter = require('../routes/employees');
const schedulesRouter = require('../routes/schedules');
const servicesRouter = require('../routes/services');
const appointmentsRouter = require('../routes/appointments');
const db = require('../models');

// Mock Sequelize models
jest.mock('../models', () => {
  const mockEmployee = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    findOne: jest.fn(),
  };

  const mockEmployeeSchedule = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    bulkCreate: jest.fn(),
  };

  const mockService = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockAppointment = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockScheduleExchange = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  return {
    Employee: mockEmployee,
    EmployeeSchedule: mockEmployeeSchedule,
    Service: mockService,
    Appointment: mockAppointment,
    ScheduleExchange: mockScheduleExchange,
  };
});

// Mock Axios for inter-service communication
jest.mock('axios');

// Setup Express app for testing
const app = express();
app.use(express.json());
app.use('/api/employees', employeesRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/services', servicesRouter);
app.use('/api/appointments', appointmentsRouter);

describe('Schedules Service Integration Tests', () => {
  let mockAxios;
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockAxios = sinon.mock(axios);
  });

  afterEach(() => {
    mockAxios.restore();
  });

  describe('Employees API', () => {
    it('should get all employees', async () => {
      const mockEmployees = [
        { 
          id: 1, 
          name: 'Dr. Anisa Wijaya', 
          role: 'PHARMACIST', 
          email: 'anisa@farmanesia.com', 
          phone: '081234567800',
          status: 'active'
        },
        { 
          id: 2, 
          name: 'Budi Prakoso', 
          role: 'CASHIER', 
          email: 'budi@farmanesia.com', 
          phone: '081234567801',
          status: 'active'
        }
      ];

      db.Employee.findAll.mockResolvedValue(mockEmployees);

      const response = await request(app)
        .get('/api/employees')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(2);
      expect(response.body.data[0].name).to.equal('Dr. Anisa Wijaya');
      expect(db.Employee.findAll).toHaveBeenCalled();
    });

    it('should create a new employee', async () => {
      const newEmployee = {
        name: 'Rini Setiawati',
        role: 'PHARMACIST',
        email: 'rini@farmanesia.com',
        phone: '081234567803',
        address: 'Jl. Kesehatan No. 15',
        status: 'active'
      };

      const createdEmployee = {
        id: 3,
        ...newEmployee,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.Employee.create.mockResolvedValue(createdEmployee);

      const response = await request(app)
        .post('/api/employees')
        .send(newEmployee)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.name).to.equal('Rini Setiawati');
      expect(db.Employee.create).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Rini Setiawati',
        role: 'PHARMACIST'
      }));
    });
  });

  describe('Schedules API', () => {
    it('should get employee schedules for a date range', async () => {
      const mockEmployees = [
        { 
          id: 1, 
          name: 'Dr. Anisa Wijaya', 
          role: 'PHARMACIST', 
          status: 'active'
        },
        { 
          id: 2, 
          name: 'Budi Prakoso', 
          role: 'CASHIER', 
          status: 'active'
        }
      ];

      const mockSchedules = [
        {
          id: 1,
          employee_id: 1,
          date: '2025-05-10',
          shift: 'Pagi',
          start_time: '08:00',
          end_time: '14:00'
        },
        {
          id: 2,
          employee_id: 1,
          date: '2025-05-11',
          shift: 'Siang',
          start_time: '14:00',
          end_time: '20:00'
        },
        {
          id: 3,
          employee_id: 2,
          date: '2025-05-10',
          shift: 'Siang',
          start_time: '14:00',
          end_time: '20:00'
        }
      ];

      db.Employee.findAll.mockResolvedValue(mockEmployees);
      db.EmployeeSchedule.findAll.mockResolvedValue(mockSchedules);

      const response = await request(app)
        .get('/api/schedules?start_date=2025-05-10&end_date=2025-05-11')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(2);
      expect(response.body.meta.start_date).to.equal('2025-05-10');
      expect(response.body.meta.end_date).to.equal('2025-05-11');
      expect(db.EmployeeSchedule.findAll).toHaveBeenCalled();
    });

    it('should create a new schedule for an employee', async () => {
      const newSchedule = {
        employee_id: 1,
        date: '2025-05-12',
        shift: 'Pagi',
        start_time: '08:00',
        end_time: '14:00'
      };

      const createdSchedule = {
        id: 4,
        ...newSchedule,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.EmployeeSchedule.create.mockResolvedValue(createdSchedule);
      db.Employee.findByPk.mockResolvedValue({
        id: 1,
        name: 'Dr. Anisa Wijaya',
        role: 'PHARMACIST'
      });

      const response = await request(app)
        .post('/api/schedules')
        .send(newSchedule)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.date).to.equal('2025-05-12');
      expect(response.body.data.shift).to.equal('Pagi');
      expect(db.EmployeeSchedule.create).toHaveBeenCalled();
    });
  });

  describe('Services API', () => {
    it('should get all services', async () => {
      const mockServices = [
        { 
          id: 1, 
          name: 'Konsultasi Obat', 
          duration: 30, 
          price: 50000, 
          required_role: 'PHARMACIST',
          is_active: true
        },
        { 
          id: 2, 
          name: 'Cek Tekanan Darah', 
          duration: 15, 
          price: 25000, 
          required_role: 'PHARMACIST',
          is_active: true
        }
      ];

      db.Service.findAll.mockResolvedValue(mockServices);

      const response = await request(app)
        .get('/api/services')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(2);
      expect(response.body.data[0].name).to.equal('Konsultasi Obat');
      expect(db.Service.findAll).toHaveBeenCalled();
    });
  });

  describe('Appointments API', () => {
    it('should get all appointments', async () => {
      const mockAppointments = [
        {
          id: 1,
          customer_id: 1,
          employee_id: 1,
          service_id: 1,
          scheduled_date: '2025-05-10T10:00:00Z',
          duration: 30,
          status: 'confirmed',
          notes: 'Konsultasi obat diabetes',
          Employee: {
            id: 1,
            name: 'Dr. Anisa Wijaya',
            role: 'PHARMACIST'
          },
          Service: {
            id: 1,
            name: 'Konsultasi Obat',
            duration: 30,
            price: 50000
          }
        }
      ];

      db.Appointment.findAll.mockResolvedValue(mockAppointments);

      const response = await request(app)
        .get('/api/appointments')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(1);
      expect(response.body.data[0].status).to.equal('confirmed');
      expect(db.Appointment.findAll).toHaveBeenCalled();
    });

    it('should create a new appointment with customer data', async () => {
      const newAppointment = {
        customer_id: 1,
        employee_id: 1,
        service_id: 1,
        scheduled_date: '2025-05-15T14:00:00Z',
        notes: 'Konsultasi obat hipertensi'
      };

      const createdAppointment = {
        id: 2,
        ...newAppointment,
        duration: 30,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        Employee: {
          id: 1,
          name: 'Dr. Anisa Wijaya',
          role: 'PHARMACIST'
        },
        Service: {
          id: 1,
          name: 'Konsultasi Obat',
          duration: 30,
          price: 50000
        }
      };

      db.Appointment.create.mockResolvedValue(createdAppointment);
      db.Employee.findByPk.mockResolvedValue({
        id: 1,
        name: 'Dr. Anisa Wijaya',
        role: 'PHARMACIST'
      });
      db.Service.findByPk.mockResolvedValue({
        id: 1,
        name: 'Konsultasi Obat',
        duration: 30,
        price: 50000
      });
      
      // Mock for customers service integration - fetching customer data
      mockAxios.expects('get')
        .withArgs('http://customers-service:3000/api/customers/1')
        .resolves({ 
          data: { 
            success: true, 
            data: {
              id: 1,
              name: 'Budi Santoso',
              email: 'budi@example.com',
              phone: '081234567890'
            }
          } 
        });

      const response = await request(app)
        .post('/api/appointments')
        .send(newAppointment)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.notes).to.equal('Konsultasi obat hipertensi');
      expect(response.body.data.customer).to.not.be.undefined;
      expect(response.body.data.customer.name).to.equal('Budi Santoso');
      expect(db.Appointment.create).toHaveBeenCalled();
      
      mockAxios.verify();
    });

    it('should handle error when customers service is down', async () => {
      const newAppointment = {
        customer_id: 1,
        employee_id: 1,
        service_id: 1,
        scheduled_date: '2025-05-15T14:00:00Z',
        notes: 'Konsultasi obat hipertensi'
      };

      const createdAppointment = {
        id: 2,
        ...newAppointment,
        duration: 30,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        Employee: {
          id: 1,
          name: 'Dr. Anisa Wijaya',
          role: 'PHARMACIST'
        },
        Service: {
          id: 1,
          name: 'Konsultasi Obat',
          duration: 30,
          price: 50000
        }
      };

      db.Appointment.create.mockResolvedValue(createdAppointment);
      db.Employee.findByPk.mockResolvedValue({
        id: 1,
        name: 'Dr. Anisa Wijaya',
        role: 'PHARMACIST'
      });
      db.Service.findByPk.mockResolvedValue({
        id: 1,
        name: 'Konsultasi Obat',
        duration: 30,
        price: 50000
      });
      
      // Mock network error for customers service
      mockAxios.expects('get')
        .withArgs('http://customers-service:3000/api/customers/1')
        .rejects(new Error('Network Error'));

      const response = await request(app)
        .post('/api/appointments')
        .send(newAppointment)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.notes).to.equal('Konsultasi obat hipertensi');
      expect(response.body.data.customer).to.be.null;
      expect(response.body.warnings).to.include('Gagal mengambil data pelanggan');
      expect(db.Appointment.create).toHaveBeenCalled();
      
      mockAxios.verify();
    });
  });
});
