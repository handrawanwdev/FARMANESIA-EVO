const request = require('supertest');
const express = require('express');
const axios = require('axios');
const { expect } = require('chai');
const sinon = require('sinon');
const customersRouter = require('../routes/customers');
const segmentsRouter = require('../routes/segments');
const db = require('../models');

// Mock Sequelize models
jest.mock('../models', () => {
  const mockCustomer = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    findOne: jest.fn(),
  };

  const mockSegment = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockCustomerNote = {
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockCustomerSegment = {
    findAll: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn(),
  };

  return {
    Customer: mockCustomer,
    Segment: mockSegment,
    CustomerNote: mockCustomerNote,
    CustomerSegment: mockCustomerSegment,
  };
});

// Mock Axios for inter-service communication
jest.mock('axios');

// Setup Express app for testing
const app = express();
app.use(express.json());
app.use('/api/customers', customersRouter);
app.use('/api/segments', segmentsRouter);

describe('Customers Service Integration Tests', () => {
  let mockAxios;
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockAxios = sinon.mock(axios);
  });

  afterEach(() => {
    mockAxios.restore();
  });

  describe('Customers API', () => {
    it('should get all customers', async () => {
      const mockCustomers = [
        { 
          id: 1, 
          name: 'Budi Santoso', 
          email: 'budi@example.com', 
          phone: '081234567890',
          Segments: [{ id: 1, name: 'VIP' }]
        },
        { 
          id: 2, 
          name: 'Ani Wijaya', 
          email: 'ani@example.com', 
          phone: '081234567891',
          Segments: [] 
        }
      ];

      db.Customer.findAll.mockResolvedValue(mockCustomers);

      const response = await request(app)
        .get('/api/customers')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(2);
      expect(response.body.data[0].name).to.equal('Budi Santoso');
      expect(db.Customer.findAll).toHaveBeenCalled();
    });

    it('should create a new customer', async () => {
      const newCustomer = {
        name: 'Dewi Kusuma',
        email: 'dewi@example.com',
        phone: '081234567892',
        address: 'Jl. Merdeka No. 10',
        segments: [1, 2]
      };

      const createdCustomer = {
        id: 3,
        ...newCustomer,
        segments: undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      db.Customer.create.mockResolvedValue(createdCustomer);
      
      // Mock for schedules service integration - checking if there are appointments
      mockAxios.expects('get')
        .withArgs('http://schedules-service:3000/api/appointments/check', { params: { customer_id: 3 } })
        .resolves({ data: { success: true, has_appointments: false } });

      const response = await request(app)
        .post('/api/customers')
        .send(newCustomer)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.name).to.equal('Dewi Kusuma');
      expect(db.Customer.create).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Dewi Kusuma',
        email: 'dewi@example.com'
      }));
      
      mockAxios.verify();
    });

    it('should get customer by id with appointment data', async () => {
      const mockCustomer = { 
        id: 1, 
        name: 'Budi Santoso', 
        email: 'budi@example.com', 
        phone: '081234567890',
        Segments: [{ id: 1, name: 'VIP' }]
      };

      db.Customer.findByPk.mockResolvedValue(mockCustomer);
      
      // Mock for schedules service integration - fetching appointments
      const mockAppointments = [
        {
          id: 1,
          customer_id: 1,
          employee_id: 3,
          service_id: 2,
          scheduled_date: '2025-05-10T10:00:00Z',
          status: 'confirmed',
          employee: {
            name: 'Dr. Anisa Wijaya',
            role: 'PHARMACIST'
          },
          service: {
            name: 'Konsultasi Obat',
            duration: 30
          }
        }
      ];
      
      mockAxios.expects('get')
        .withArgs('http://schedules-service:3000/api/appointments', { params: { customer_id: 1 } })
        .resolves({ data: { success: true, data: mockAppointments } });

      const response = await request(app)
        .get('/api/customers/1?include_appointments=true')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.name).to.equal('Budi Santoso');
      expect(response.body.data.appointments).to.have.lengthOf(1);
      expect(response.body.data.appointments[0].service.name).to.equal('Konsultasi Obat');
      expect(db.Customer.findByPk).toHaveBeenCalledWith(1, expect.anything());
      
      mockAxios.verify();
    });
  });

  describe('Segments API', () => {
    it('should get all segments', async () => {
      const mockSegments = [
        { id: 1, name: 'VIP', description: 'Customer VIP', customer_count: 5 },
        { id: 2, name: 'Regular', description: 'Customer Reguler', customer_count: 10 }
      ];

      db.Segment.findAll.mockResolvedValue(mockSegments);

      const response = await request(app)
        .get('/api/segments')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data).to.have.lengthOf(2);
      expect(response.body.data[0].name).to.equal('VIP');
      expect(db.Segment.findAll).toHaveBeenCalled();
    });

    it('should handle error when schedules service is down', async () => {
      const mockCustomer = { 
        id: 1, 
        name: 'Budi Santoso', 
        email: 'budi@example.com', 
        phone: '081234567890',
        Segments: [{ id: 1, name: 'VIP' }]
      };

      db.Customer.findByPk.mockResolvedValue(mockCustomer);
      
      // Mock network error for schedules service
      mockAxios.expects('get')
        .withArgs('http://schedules-service:3000/api/appointments', { params: { customer_id: 1 } })
        .rejects(new Error('Network Error'));

      const response = await request(app)
        .get('/api/customers/1?include_appointments=true')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).to.equal(true);
      expect(response.body.data.name).to.equal('Budi Santoso');
      expect(response.body.data.appointments).to.equal(null);
      expect(response.body.warnings).to.include('Gagal mengambil data appointment');
      
      mockAxios.verify();
    });
  });
});
