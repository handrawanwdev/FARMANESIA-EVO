require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Sequelize } = require('sequelize');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware, metrics } = require('../../monitoring');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4001;
const serviceName = 'finance-service';

// Initialize logger
const logger = createServiceLogger(serviceName);

// Database connection
const dbUrl = process.env.FINANCE_DB_URL || process.env.DATABASE_URL;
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
app.use(cors());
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

// Routes
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: serviceName,
    timestamp: new Date().toISOString()
  });
});

app.get('/metrics', metricsMiddleware);

// Finance dashboard summary route
app.get('/api/finance/summary', async (req, res) => {
  try {
    // Demo Data Key didapat dari memory USER - PENGGUNAAN REAL DATABASE WITH FALLBACK MEKANISME
    const databaseConnected = await testDbConnection();
    
    let financeData;
    
    if (databaseConnected) {
      // Jika database tersambung, ambil data dari database
      financeData = await measureDbQuery('finance_summary', async () => {
        // Query database menggunakan sequelize
        const currentYear = new Date().getFullYear();
        const incomeQuery = `
          SELECT 
            SUM(amount) as total, 
            EXTRACT(MONTH FROM date) as month 
          FROM finance.incomes 
          WHERE EXTRACT(YEAR FROM date) = ${currentYear}
          GROUP BY month
          ORDER BY month
        `;
        
        const expenseQuery = `
          SELECT 
            SUM(amount) as total, 
            EXTRACT(MONTH FROM date) as month 
          FROM finance.expenses 
          WHERE EXTRACT(YEAR FROM date) = ${currentYear}
          GROUP BY month
          ORDER BY month
        `;
        
        const [incomeResults, expenseResults] = await Promise.all([
          sequelize.query(incomeQuery),
          sequelize.query(expenseQuery)
        ]);
        
        const incomes = incomeResults[0];
        const expenses = expenseResults[0];
        
        // Menghitung total
        const totalIncome = incomes.reduce((acc, curr) => acc + parseFloat(curr.total), 0);
        const totalExpense = expenses.reduce((acc, curr) => acc + parseFloat(curr.total), 0);
        
        // Data untuk grafik income vs expense
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const incomeByMonth = Array(12).fill(0);
        const expenseByMonth = Array(12).fill(0);
        
        incomes.forEach(inc => {
          incomeByMonth[parseInt(inc.month) - 1] = parseFloat(inc.total);
        });
        
        expenses.forEach(exp => {
          expenseByMonth[parseInt(exp.month) - 1] = parseFloat(exp.total);
        });
        
        // Menghitung recent transactions - 5 transaksi terakhir
        const recentTransactionsQuery = `
          (SELECT 'income' as type, description, amount, date FROM finance.incomes ORDER BY date DESC LIMIT 5)
          UNION
          (SELECT 'expense' as type, description, amount, date FROM finance.expenses ORDER BY date DESC LIMIT 5)
          ORDER BY date DESC
          LIMIT 5
        `;
        
        const recentTransactionsResult = await sequelize.query(recentTransactionsQuery);
        const recentTransactions = recentTransactionsResult[0];
        
        return {
          success: true,
          data: {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            incomeVsExpenseMonthly: {
              months,
              income: incomeByMonth,
              expense: expenseByMonth
            },
            recentTransactions
          }
        };
      });
      
      logger.info('Finance data retrieved from database successfully');
    } else {
      // Fallback ke mock data jika database tidak tersambung
      logger.warn('Database connection failed, falling back to mock data');
      
      financeData = {
        success: true,
        data: {
          totalIncome: 42500000,
          totalExpense: 35750000,
          balance: 6750000,
          incomeVsExpenseMonthly: {
            months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            income: [32000000, 38500000, 42000000, 45500000, 41000000, 42500000],
            expense: [28000000, 32500000, 34000000, 36000000, 33500000, 35750000]
          },
          recentTransactions: [
            { type: 'income', description: 'Penjualan obat', amount: 5250000, date: '2025-05-04T10:30:00Z' },
            { type: 'expense', description: 'Pembelian stok', amount: 3800000, date: '2025-05-03T14:45:00Z' },
            { type: 'income', description: 'Penjualan alat kesehatan', amount: 2750000, date: '2025-05-02T09:15:00Z' },
            { type: 'expense', description: 'Gaji karyawan', amount: 12500000, date: '2025-05-01T16:00:00Z' },
            { type: 'income', description: 'Penjualan suplemen', amount: 1850000, date: '2025-04-30T11:20:00Z' }
          ]
        }
      };
    }
    
    res.status(200).json(financeData);
  } catch (error) {
    logger.error(`Error retrieving finance data: ${error.message}`);
    
    // Fallback ke mock data pada error
    res.status(200).json({
      success: true,
      data: {
        totalIncome: 42500000,
        totalExpense: 35750000,
        balance: 6750000,
        incomeVsExpenseMonthly: {
          months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          income: [32000000, 38500000, 42000000, 45500000, 41000000, 42500000],
          expense: [28000000, 32500000, 34000000, 36000000, 33500000, 35750000]
        },
        recentTransactions: [
          { type: 'income', description: 'Penjualan obat', amount: 5250000, date: '2025-05-04T10:30:00Z' },
          { type: 'expense', description: 'Pembelian stok', amount: 3800000, date: '2025-05-03T14:45:00Z' },
          { type: 'income', description: 'Penjualan alat kesehatan', amount: 2750000, date: '2025-05-02T09:15:00Z' },
          { type: 'expense', description: 'Gaji karyawan', amount: 12500000, date: '2025-05-01T16:00:00Z' },
          { type: 'income', description: 'Penjualan suplemen', amount: 1850000, date: '2025-04-30T11:20:00Z' }
        ]
      }
    });
  }
});

// Income vs Expense Chart Data - Sesuai dengan memori USER tentang chart baru
app.get('/api/finance/income-vs-expense', async (req, res) => {
  try {
    const databaseConnected = await testDbConnection();
    
    let chartData;
    
    if (databaseConnected) {
      // Mengambil data dari database
      chartData = await measureDbQuery('income_vs_expense_monthly', async () => {
        const months = 6; // Menampilkan 6 bulan terakhir sesuai dengan memori USER
        const currentDate = new Date();
        const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - months + 1, 1);
        
        const incomeQuery = `
          SELECT 
            EXTRACT(YEAR FROM date) as year,
            EXTRACT(MONTH FROM date) as month,
            SUM(amount) as total
          FROM finance.incomes 
          WHERE date >= '${startDate.toISOString().split('T')[0]}'
          GROUP BY year, month
          ORDER BY year, month
        `;
        
        const expenseQuery = `
          SELECT 
            EXTRACT(YEAR FROM date) as year,
            EXTRACT(MONTH FROM date) as month,
            SUM(amount) as total
          FROM finance.expenses 
          WHERE date >= '${startDate.toISOString().split('T')[0]}'
          GROUP BY year, month
          ORDER BY year, month
        `;
        
        const [incomeResults, expenseResults] = await Promise.all([
          sequelize.query(incomeQuery),
          sequelize.query(expenseQuery)
        ]);
        
        // Format data
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const incomeByMonth = {};
        const expenseByMonth = {};
        
        // Initiate with zeros for all months
        for (let i = 0; i < months; i++) {
          const month = new Date(currentDate.getFullYear(), currentDate.getMonth() - months + i + 1, 1);
          const key = `${month.getFullYear()}-${month.getMonth()+1}`;
          incomeByMonth[key] = 0;
          expenseByMonth[key] = 0;
        }
        
        // Fill with actual data
        incomeResults[0].forEach(item => {
          const key = `${item.year}-${item.month}`;
          if (key in incomeByMonth) {
            incomeByMonth[key] = parseFloat(item.total);
          }
        });
        
        expenseResults[0].forEach(item => {
          const key = `${item.year}-${item.month}`;
          if (key in expenseByMonth) {
            expenseByMonth[key] = parseFloat(item.total);
          }
        });
        
        // Convert to arrays for ApexCharts
        const categories = [];
        const incomeData = [];
        const expenseData = [];
        
        for (let i = 0; i < months; i++) {
          const month = new Date(currentDate.getFullYear(), currentDate.getMonth() - months + i + 1, 1);
          const key = `${month.getFullYear()}-${month.getMonth()+1}`;
          categories.push(monthNames[month.getMonth()]);
          incomeData.push(incomeByMonth[key]);
          expenseData.push(expenseByMonth[key]);
        }
        
        return {
          success: true,
          data: {
            months: categories,
            income: incomeData,
            expense: expenseData
          }
        };
      });
      
      logger.info('Income vs Expense chart data retrieved from database successfully');
    } else {
      // Fallback ke mock data
      logger.warn('Database connection failed, falling back to mock data for Income vs Expense chart');
      
      chartData = {
        success: true,
        data: {
          months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
          income: [32000000, 38500000, 42000000, 45500000, 41000000, 42500000],
          expense: [28000000, 32500000, 34000000, 36000000, 33500000, 35750000]
        }
      };
    }
    
    res.status(200).json(chartData);
  } catch (error) {
    logger.error(`Error retrieving income vs expense chart data: ${error.message}`);
    
    // Fallback ke mock data pada error
    res.status(200).json({
      success: true,
      data: {
        months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
        income: [32000000, 38500000, 42000000, 45500000, 41000000, 42500000],
        expense: [28000000, 32500000, 34000000, 36000000, 33500000, 35750000]
      }
    });
  }
});

// Define API routes
const incomesRouter = require('./routes/incomes');
const expensesRouter = require('./routes/expenses');
const transfersRouter = require('./routes/transfers');
const ledgerRouter = require('./routes/ledger');
const reportsRouter = require('./routes/reports');

// Mount routers - commented out until route files are created
// app.use('/api/finance/incomes', incomesRouter);
// app.use('/api/finance/expenses', expensesRouter);
// app.use('/api/finance/transfers', transfersRouter);
// app.use('/api/finance/ledger', ledgerRouter);
// app.use('/api/finance/reports', reportsRouter);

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
