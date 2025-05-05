require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Sequelize } = require('sequelize');
const moment = require('moment');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware, metrics } = require('../../monitoring');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4007;
const serviceName = 'schedules-service';

// Initialize logger
const logger = createServiceLogger(serviceName);

// Database connection
const dbUrl = process.env.SCHEDULES_DB_URL || process.env.DATABASE_URL;
const sequelize = new Sequelize(dbUrl, {
  logging: (msg) => logger.debug(msg)
});

// Test database connection
async function testDbConnection() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully');
    return true;
  } catch (error) {
    logger.error(`Unable to connect to the database: ${error.message}`);
    return false;
  }
}

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:7072', 'http://localhost:3000', process.env.FRONTEND_URL || 'http://farmanesia-frontend:7072'],
  credentials: true
}));
app.use(express.json());
app.use(morgan('combined'));
app.use(requestLoggerMiddleware(serviceName));

// Helper - Database Query Timer
const measureDbQuery = async (operation, callback) => {
  const startTime = Date.now();
  let success = false;
  
  try {
    const result = await callback();
    success = true;
    return result;
  } catch (error) {
    throw error;
  } finally {
    const duration = Date.now() - startTime;
    metrics.databaseQueryDurationMs.observe({ 
      service: serviceName, 
      operation, 
      success: success.toString() 
    }, duration);
  }
};

// Color scheme configuration - red-orange theme consistent with other modules
const colorScheme = {
  name: 'red-orange',
  gradientFrom: 'red-600',
  gradientTo: 'orange-500',
  borderColor: 'border-red-100',
  activeBg: 'bg-gradient-to-r from-red-600 to-orange-500',
  hoverBg: 'bg-red-50',
  hoverText: 'text-red-600'
};

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const healthStatus = await serviceHealth.checkServiceHealth();
    
    res.status(healthStatus.status === 'healthy' ? 200 : 
               healthStatus.status === 'degraded' ? 200 : 500)
      .json(healthStatus);
  } catch (error) {
    logger.error('Error checking service health:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check service health',
      timestamp: new Date().toISOString()
    });
  }
});

// UI Configuration endpoint - provides UI customization info
app.get('/api/schedules/ui-config', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      colorScheme,
      layout: {
        useFarmanesiaOrnaments: true,
        cardBasedLayout: true,
        borderColor: 'border-red-100',
        backgroundWhite: true,
        shadowSm: true
      },
      navigation: {
        horizontal: true,
        activePage: {
          gradient: true,
          from: 'red-600',
          to: 'orange-500'
        },
        hoverEffect: {
          background: 'bg-red-50',
          text: 'text-red-600'
        }
      }
    }
  });
});

// Appointments API endpoints
app.get('/api/schedules/appointments', async (req, res) => {
  const { date, status } = req.query;
  
  try {
    const databaseConnected = await testDbConnection();
    
    if (databaseConnected) {
      // Fetch real data from database if connected
      const appointmentsData = await measureDbQuery('list_appointments', async () => {
        let whereClause = '';
        const replacements = {};
        
        if (date) {
          whereClause += ' AND DATE(a.scheduled_date) = :date';
          replacements.date = date;
        }
        
        if (status) {
          whereClause += ' AND a.status = :status';
          replacements.status = status;
        }
        
        const query = `
          SELECT 
            a.*,
            c.name as customer_name,
            c.phone as customer_phone,
            e.name as employee_name,
            s.name as service_name
          FROM 
            schedules.appointments a
          LEFT JOIN 
            customers.customers c ON a.customer_id = c.id
          LEFT JOIN 
            schedules.employees e ON a.employee_id = e.id
          LEFT JOIN 
            schedules.services s ON a.service_id = s.id
          WHERE 
            a.tenant_id = 1 ${whereClause}
          ORDER BY 
            a.scheduled_date ASC
          LIMIT 50
        `;
        
        const [results] = await sequelize.query(query, { replacements });
        return results;
      });
      
      return res.status(200).json({
        success: true,
        data: appointmentsData
      });
    }
    
    // Fallback to mock data if database not connected
    logger.warn('Database connection failed, using mock data for appointments');
    return res.status(200).json({
      success: true,
      data: getMockAppointments()
    });
  } catch (error) {
    logger.error(`Error fetching appointments: ${error.message}`);
    
    // Error resilience - return mock data
    return res.status(200).json({
      success: true,
      data: getMockAppointments()
    });
  }
});

// Employee schedules API endpoint
app.get('/api/schedules/employees', async (req, res) => {
  const { date } = req.query;
  const currentDate = date ? moment(date) : moment();
  
  try {
    const databaseConnected = await testDbConnection();
    
    if (databaseConnected) {
      // Fetch real data from database if connected
      const schedulesData = await measureDbQuery('list_employee_schedules', async () => {
        const startOfWeek = currentDate.clone().startOf('week').format('YYYY-MM-DD');
        const endOfWeek = currentDate.clone().endOf('week').format('YYYY-MM-DD');
        
        const query = `
          SELECT 
            e.id,
            e.name,
            e.role,
            e.phone,
            e.email,
            s.date,
            s.shift,
            s.start_time,
            s.end_time
          FROM 
            schedules.employees e
          LEFT JOIN 
            schedules.employee_schedules s ON e.id = s.employee_id
          WHERE 
            s.date BETWEEN :startOfWeek AND :endOfWeek
          ORDER BY 
            s.date ASC, s.start_time ASC
        `;
        
        const [results] = await sequelize.query(query, {
          replacements: { startOfWeek, endOfWeek }
        });
        
        // Process and group by employee
        const schedulesByEmployee = {};
        results.forEach(row => {
          if (!schedulesByEmployee[row.id]) {
            schedulesByEmployee[row.id] = {
              id: row.id,
              name: row.name,
              role: row.role,
              phone: row.phone,
              email: row.email,
              shifts: []
            };
          }
          
          schedulesByEmployee[row.id].shifts.push({
            date: row.date,
            shift: row.shift,
            start_time: row.start_time,
            end_time: row.end_time
          });
        });
        
        return Object.values(schedulesByEmployee);
      });
      
      return res.status(200).json({
        success: true,
        data: schedulesData
      });
    }
    
    // Fallback to mock data if database not connected
    logger.warn('Database connection failed, using mock data for employee schedules');
    return res.status(200).json({
      success: true,
      data: getMockEmployeeSchedules(currentDate)
    });
  } catch (error) {
    logger.error(`Error fetching employee schedules: ${error.message}`);
    
    // Error resilience - return mock data
    return res.status(200).json({
      success: true,
      data: getMockEmployeeSchedules(currentDate)
    });
  }
});

// Schedule analytics API endpoint
app.get('/api/schedules/analytics', async (req, res) => {
  try {
    const databaseConnected = await testDbConnection();
    
    if (databaseConnected) {
      // Fetch real data from database if connected
      const analyticsData = await measureDbQuery('get_schedule_analytics', async () => {
        const today = moment().format('YYYY-MM-DD');
        
        // Appointments count by status
        const appointmentsQuery = `
          SELECT 
            status,
            COUNT(*) as count
          FROM 
            schedules.appointments
          WHERE 
            DATE(scheduled_date) = :today
          GROUP BY 
            status
        `;
        
        // Services distribution
        const servicesQuery = `
          SELECT 
            s.name,
            COUNT(*) as count
          FROM 
            schedules.appointments a
          JOIN 
            schedules.services s ON a.service_id = s.id
          WHERE 
            DATE(a.scheduled_date) BETWEEN :startDate AND :endDate
          GROUP BY 
            s.name
          ORDER BY 
            count DESC
          LIMIT 5
        `;
        
        // Employee load
        const employeeLoadQuery = `
          SELECT 
            e.name,
            COUNT(*) as appointment_count
          FROM 
            schedules.appointments a
          JOIN 
            schedules.employees e ON a.employee_id = e.id
          WHERE 
            DATE(a.scheduled_date) = :today
          GROUP BY 
            e.name
          ORDER BY 
            appointment_count DESC
        `;
        
        const [appointmentsResults, servicesResults, employeeLoadResults] = await Promise.all([
          sequelize.query(appointmentsQuery, {
            replacements: { today },
            type: sequelize.QueryTypes.SELECT
          }),
          sequelize.query(servicesQuery, {
            replacements: { 
              startDate: moment().subtract(30, 'days').format('YYYY-MM-DD'),
              endDate: moment().format('YYYY-MM-DD')
            },
            type: sequelize.QueryTypes.SELECT
          }),
          sequelize.query(employeeLoadQuery, {
            replacements: { today },
            type: sequelize.QueryTypes.SELECT
          })
        ]);
        
        // Process appointment status counts
        const appointmentStatus = {
          confirmed: 0,
          pending: 0,
          cancelled: 0,
          completed: 0
        };
        
        appointmentsResults.forEach(item => {
          appointmentStatus[item.status.toLowerCase()] = parseInt(item.count);
        });
        
        return {
          appointmentsToday: Object.values(appointmentStatus).reduce((a, b) => a + b, 0),
          appointmentStatus,
          servicesDistribution: servicesResults,
          employeeLoad: employeeLoadResults
        };
      });
      
      return res.status(200).json({
        success: true,
        data: analyticsData
      });
    }
    
    // Fallback to mock data if database not connected
    logger.warn('Database connection failed, using mock data for schedule analytics');
    return res.status(200).json({
      success: true,
      data: getMockScheduleAnalytics()
    });
  } catch (error) {
    logger.error(`Error fetching schedule analytics: ${error.message}`);
    
    // Error resilience - return mock data
    return res.status(200).json({
      success: true,
      data: getMockScheduleAnalytics()
    });
  }
});

// Pharmacists on duty API endpoint
app.get('/api/schedules/pharmacists-on-duty', async (req, res) => {
  try {
    const databaseConnected = await testDbConnection();
    const today = moment().format('YYYY-MM-DD');
    
    if (databaseConnected) {
      // Fetch real data from database if connected
      const pharmacistsData = await measureDbQuery('get_pharmacists_on_duty', async () => {
        const query = `
          SELECT 
            e.id,
            e.name,
            s.shift,
            s.start_time,
            s.end_time
          FROM 
            schedules.employees e
          JOIN 
            schedules.employee_schedules s ON e.id = s.employee_id
          WHERE 
            e.role = 'PHARMACIST' AND
            s.date = :today
          ORDER BY 
            s.start_time ASC
        `;
        
        const [results] = await sequelize.query(query, {
          replacements: { today }
        });
        
        return results;
      });
      
      return res.status(200).json({
        success: true,
        data: pharmacistsData
      });
    }
    
    // Fallback to mock data if database not connected
    logger.warn('Database connection failed, using mock data for pharmacists on duty');
    return res.status(200).json({
      success: true,
      data: [
        { id: 1, name: 'Rizky Pratama', shift: 'Pagi', start_time: '08:00:00', end_time: '14:00:00' },
        { id: 2, name: 'Dewi Sartika', shift: 'Siang', start_time: '14:00:00', end_time: '20:00:00' },
        { id: 3, name: 'Fajar Ramadhan', shift: 'Malam', start_time: '20:00:00', end_time: '08:00:00' }
      ]
    });
  } catch (error) {
    logger.error(`Error fetching pharmacists on duty: ${error.message}`);
    
    // Error resilience - return mock data
    return res.status(200).json({
      success: true,
      data: [
        { id: 1, name: 'Rizky Pratama', shift: 'Pagi', start_time: '08:00:00', end_time: '14:00:00' },
        { id: 2, name: 'Dewi Sartika', shift: 'Siang', start_time: '14:00:00', end_time: '20:00:00' },
        { id: 3, name: 'Fajar Ramadhan', shift: 'Malam', start_time: '20:00:00', end_time: '08:00:00' }
      ]
    });
  }
});

// Import route handlers
const employeesRoutes = require('./routes/employees');
const schedulesRoutes = require('./routes/schedules');
const servicesRoutes = require('./routes/services');
const appointmentsRoutes = require('./routes/appointments');
const integrationsRoutes = require('./routes/integrations');

// Register API routes
app.use('/api/employees', employeesRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/integrations', integrationsRoutes);

// Mock data helpers
function getMockAppointments() {
  const today = moment().format('YYYY-MM-DD');
  
  return [
    {
      id: 1,
      customer_id: 1,
      customer_name: 'Budi Santoso',
      customer_phone: '081234567890',
      employee_id: 1,
      employee_name: 'Rizky Pratama',
      service_id: 1,
      service_name: 'Konsultasi Umum',
      scheduled_date: `${today}T10:00:00Z`,
      duration: 30,
      status: 'confirmed',
      notes: 'Pasien rutin bulanan'
    },
    {
      id: 2,
      customer_id: 2,
      customer_name: 'Siti Rahayu',
      customer_phone: '081234567891',
      employee_id: 1,
      employee_name: 'Rizky Pratama',
      service_id: 2,
      service_name: 'Pengambilan Obat',
      scheduled_date: `${today}T10:30:00Z`,
      duration: 15,
      status: 'confirmed',
      notes: 'Resep dari dr. Anita'
    },
    {
      id: 3,
      customer_id: 3,
      customer_name: 'Ahmad Hidayat',
      customer_phone: '081234567892',
      employee_id: 1,
      employee_name: 'Rizky Pratama',
      service_id: 3,
      service_name: 'Konsultasi Khusus',
      scheduled_date: `${today}T11:00:00Z`,
      duration: 45,
      status: 'confirmed',
      notes: 'Konsultasi diet diabetes'
    },
    {
      id: 4,
      customer_id: 4,
      customer_name: 'Rina Wijaya',
      customer_phone: '081234567893',
      employee_id: 1,
      employee_name: 'Rizky Pratama',
      service_id: 4,
      service_name: 'Cek Tekanan Darah',
      scheduled_date: `${today}T11:30:00Z`,
      duration: 15,
      status: 'confirmed',
      notes: 'Monitoring rutin mingguan'
    },
    {
      id: 5,
      customer_id: 5,
      customer_name: 'Doni Kurniawan',
      customer_phone: '081234567894',
      employee_id: 2,
      employee_name: 'Dewi Sartika',
      service_id: 1,
      service_name: 'Konsultasi Umum',
      scheduled_date: `${today}T13:00:00Z`,
      duration: 30,
      status: 'confirmed',
      notes: 'Pasien baru'
    }
  ];
}

function getMockEmployeeSchedules(date) {
  const startOfWeek = date.clone().startOf('week');
  
  return [
    {
      id: 1,
      name: 'Rizky Pratama',
      role: 'PHARMACIST',
      phone: '081234567001',
      email: 'rizky.pratama@farmanesia.id',
      shifts: [
        {
          date: startOfWeek.clone().add(0, 'days').format('YYYY-MM-DD'),
          shift: 'Pagi',
          start_time: '08:00:00',
          end_time: '14:00:00'
        },
        {
          date: startOfWeek.clone().add(1, 'days').format('YYYY-MM-DD'),
          shift: 'Pagi',
          start_time: '08:00:00',
          end_time: '14:00:00'
        },
        {
          date: startOfWeek.clone().add(2, 'days').format('YYYY-MM-DD'),
          shift: 'Siang',
          start_time: '14:00:00',
          end_time: '20:00:00'
        },
        {
          date: startOfWeek.clone().add(3, 'days').format('YYYY-MM-DD'),
          shift: 'Siang',
          start_time: '14:00:00',
          end_time: '20:00:00'
        },
        {
          date: startOfWeek.clone().add(4, 'days').format('YYYY-MM-DD'),
          shift: 'Libur',
          start_time: null,
          end_time: null
        }
      ]
    },
    {
      id: 2,
      name: 'Dewi Sartika',
      role: 'PHARMACIST',
      phone: '081234567002',
      email: 'dewi.sartika@farmanesia.id',
      shifts: [
        {
          date: startOfWeek.clone().add(0, 'days').format('YYYY-MM-DD'),
          shift: 'Siang',
          start_time: '14:00:00',
          end_time: '20:00:00'
        },
        {
          date: startOfWeek.clone().add(1, 'days').format('YYYY-MM-DD'),
          shift: 'Siang',
          start_time: '14:00:00',
          end_time: '20:00:00'
        },
        {
          date: startOfWeek.clone().add(2, 'days').format('YYYY-MM-DD'),
          shift: 'Pagi',
          start_time: '08:00:00',
          end_time: '14:00:00'
        },
        {
          date: startOfWeek.clone().add(3, 'days').format('YYYY-MM-DD'),
          shift: 'Pagi',
          start_time: '08:00:00',
          end_time: '14:00:00'
        },
        {
          date: startOfWeek.clone().add(4, 'days').format('YYYY-MM-DD'),
          shift: 'Siang',
          start_time: '14:00:00',
          end_time: '20:00:00'
        }
      ]
    },
    {
      id: 3,
      name: 'Fajar Ramadhan',
      role: 'PHARMACIST',
      phone: '081234567003',
      email: 'fajar.ramadhan@farmanesia.id',
      shifts: [
        {
          date: startOfWeek.clone().add(0, 'days').format('YYYY-MM-DD'),
          shift: 'Malam',
          start_time: '20:00:00',
          end_time: '08:00:00'
        },
        {
          date: startOfWeek.clone().add(1, 'days').format('YYYY-MM-DD'),
          shift: 'Malam',
          start_time: '20:00:00',
          end_time: '08:00:00'
        },
        {
          date: startOfWeek.clone().add(2, 'days').format('YYYY-MM-DD'),
          shift: 'Malam',
          start_time: '20:00:00',
          end_time: '08:00:00'
        },
        {
          date: startOfWeek.clone().add(3, 'days').format('YYYY-MM-DD'),
          shift: 'Libur',
          start_time: null,
          end_time: null
        },
        {
          date: startOfWeek.clone().add(4, 'days').format('YYYY-MM-DD'),
          shift: 'Malam',
          start_time: '20:00:00',
          end_time: '08:00:00'
        }
      ]
    }
  ];
}

function getMockScheduleAnalytics() {
  return {
    appointmentsToday: 15,
    appointmentStatus: {
      confirmed: 10,
      pending: 3,
      cancelled: 1,
      completed: 1
    },
    servicesDistribution: [
      { name: 'Konsultasi Umum', count: 45 },
      { name: 'Pengambilan Obat', count: 38 },
      { name: 'Cek Tekanan Darah', count: 25 },
      { name: 'Konsultasi Khusus', count: 12 },
      { name: 'Imunisasi', count: 8 }
    ],
    employeeLoad: [
      { name: 'Rizky Pratama', appointment_count: 8 },
      { name: 'Dewi Sartika', appointment_count: 5 },
      { name: 'Fajar Ramadhan', appointment_count: 2 }
    ]
  };
}

// Start server
app.listen(PORT, async () => {
  logger.info(`${serviceName} running on port ${PORT}`);
  await testDbConnection();
  
  // Register with service registry
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      const axios = require('axios');
      await axios.put(`${process.env.SERVICE_REGISTRY_URL}/register`, {
        name: serviceName,
        host: process.env.HOST || 'localhost',
        port: PORT,
        health: `/health`
      });
      logger.info(`Registered with service registry`);
    } catch (error) {
      logger.error(`Failed to register with service registry: ${error.message}`);
    }
  }
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  // Deregister from service registry
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      const axios = require('axios');
      await axios.delete(`${process.env.SERVICE_REGISTRY_URL}/register/${serviceName}`);
      logger.info(`Deregistered from service registry`);
    } catch (error) {
      logger.error(`Failed to deregister from service registry: ${error.message}`);
    }
  }
  
  process.exit(0);
});

module.exports = app;
