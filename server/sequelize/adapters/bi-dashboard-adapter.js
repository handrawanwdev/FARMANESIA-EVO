const { Sequelize, Op } = require('sequelize');
const models = require('../models');

// Tambahkan debug log untuk memeriksa koneksi database
console.log('Models yang tersedia:', Object.keys(models));
console.log('Sequelize connection status:', models.sequelize ? 'Tersedia' : 'Tidak tersedia');

// Coba koneksi terlebih dahulu dan handle fallback
const checkDatabaseConnection = async () => {
  try {
    if (!models.sequelize) {
      console.error('Sequelize connection not available');
      return false;
    }
    
    await models.sequelize.authenticate();
    console.log('Connection to database has been established successfully.');
    return true;
  } catch (err) {
    console.error('Unable to connect to the database:', err);
    return false;
  }
};

/**
 * Fungsi helper untuk memeriksa apakah model tersedia
 * @param {string} modelName - Nama model yang ingin diperiksa
 * @returns {boolean} - True jika model tersedia, false jika tidak
 */
const isModelAvailable = (modelName) => {
  return Boolean(models[modelName]);
};

/**
 * Mendapatkan data finansial untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data finansial
 */
async function getFinancialData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock financial data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('transaction') || !isModelAvailable('finance-transaction')) {
      console.error('Required models not available for financial data');
      return null;
    }
    
    // Menggunakan nama model yang sesuai dengan file model (lowercase)
    const transactions = await models.transaction.findAll({
      where: { tenantId },
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalRevenue'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'transactionCount']
      ],
      raw: true
    });
    
    const expenses = await models['finance-transaction'].findAll({
      where: { 
        tenantId,
        type: 'expense' 
      },
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalExpenses']
      ],
      raw: true
    });
    
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    
    const monthlyData = await models.transaction.findAll({
      where: { 
        tenantId,
        createdAt: { [Op.gte]: sixMonthsAgo }
      },
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'month'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'revenue']
      ],
      group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m')],
      order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });
    
    const monthlyExpenses = await models['finance-transaction'].findAll({
      where: { 
        tenantId,
        type: 'expense',
        createdAt: { [Op.gte]: sixMonthsAgo }
      },
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'month'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'expenses']
      ],
      group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m')],
      order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });
    
    const combinedMonthlyData = monthlyData.map(item => {
      const matchingExpense = monthlyExpenses.find(exp => exp.month === item.month) || { expenses: 0 };
      return {
        month: item.month,
        revenue: parseFloat(item.revenue || 0),
        expenses: parseFloat(matchingExpense.expenses || 0)
      };
    });
    
    const expenseCategories = await models['finance-transaction'].findAll({
      where: { 
        tenantId,
        type: 'expense'
      },
      attributes: [
        'category',
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'amount']
      ],
      group: ['category'],
      order: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'DESC']],
      limit: 5,
      raw: true
    });
    
    const totalExpenseAmount = expenseCategories.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
    
    return {
      totalRevenue: parseFloat(transactions[0]?.totalRevenue || 0),
      totalExpenses: parseFloat(expenses[0]?.totalExpenses || 0),
      profit: parseFloat(transactions[0]?.totalRevenue || 0) - parseFloat(expenses[0]?.totalExpenses || 0),
      cashflow: parseFloat(transactions[0]?.totalRevenue || 0) - parseFloat(expenses[0]?.totalExpenses || 0),
      accounts: {
        receivable: 0, 
        payable: 0     
      },
      monthlyData: combinedMonthlyData,
      topExpenseCategories: expenseCategories.map(category => ({
        category: category.category,
        amount: parseFloat(category.amount || 0),
        percentage: totalExpenseAmount ? (parseFloat(category.amount || 0) / totalExpenseAmount) * 100 : 0
      }))
    };
  } catch (error) {
    console.error('Error getting financial data:', error);
    return null;
  }
}

/**
 * Mendapatkan data inventory untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data inventory
 */
async function getInventoryData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock inventory data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('product')) {
      console.error('Required models not available for inventory data');
      return null;
    }
    
    const inventory = await models.product.findAll({
      where: { tenantId },
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalItems'],
        [Sequelize.fn('SUM', Sequelize.col('stockValue')), 'totalValue']
      ],
      raw: true
    });
    
    const lowStockItems = await models.product.count({
      where: { 
        tenantId,
        currentStock: { [Op.lt]: Sequelize.col('minStock') }
      }
    });
    
    const expiringItems = await models.product.count({
      where: { 
        tenantId,
        expiryDate: { 
          [Op.ne]: null,
          [Op.lt]: Sequelize.literal('DATE_ADD(CURDATE(), INTERVAL 30 DAY)')
        }
      }
    });
    
    const movingProducts = await models.product.findAll({
      where: { tenantId },
      attributes: [
        'id',
        'name',
        'currentStock',
        'stockValue'
      ],
      order: [['salesCount', 'DESC']],
      limit: 5,
      raw: true
    });
    
    const categoryDistribution = await models.product.findAll({
      where: { tenantId },
      attributes: [
        'category',
        [Sequelize.fn('SUM', Sequelize.col('stockValue')), 'value']
      ],
      group: ['category'],
      order: [[Sequelize.fn('SUM', Sequelize.col('stockValue')), 'DESC']],
      raw: true
    });
    
    const totalStockValue = parseFloat(inventory[0]?.totalValue || 0);
    
    return {
      totalValue: totalStockValue,
      totalItems: parseInt(inventory[0]?.totalItems || 0),
      lowStockItems,
      expiringSoon: expiringItems,
      mostMoving: movingProducts.map(product => ({
        productId: product.id,
        name: product.name,
        quantity: parseInt(product.currentStock || 0),
        value: parseFloat(product.stockValue || 0)
      })),
      inventoryDistribution: categoryDistribution.map(category => ({
        category: category.category,
        value: parseFloat(category.value || 0),
        percentage: totalStockValue ? (parseFloat(category.value || 0) / totalStockValue) * 100 : 0
      }))
    };
  } catch (error) {
    console.error('Error getting inventory data:', error);
    return null;
  }
}

/**
 * Mendapatkan data purchasing untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data purchasing
 */
async function getPurchasingData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock purchasing data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('purchase-order') || !isModelAvailable('supplier')) {
      console.error('Required models not available for purchasing data');
      return null;
    }
    
    const orders = await models['purchase-order'].findAll({
      where: { tenantId },
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalOrders'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'orderValue']
      ],
      raw: true
    });
    
    const pendingOrders = await models['purchase-order'].count({
      where: { 
        tenantId,
        status: 'pending'
      }
    });
    
    const pendingDeliveries = await models['purchase-order'].count({
      where: { 
        tenantId,
        status: 'approved',
        deliveryStatus: { [Op.ne]: 'delivered' }
      }
    });
    
    const suppliers = await models['purchase-order'].findAll({
      where: { tenantId },
      attributes: [
        'supplierId',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'orderCount'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'totalValue']
      ],
      include: [{
        model: models.supplier,
        attributes: ['name'],
        required: true
      }],
      group: ['supplierId'],
      order: [[Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'DESC']],
      limit: 5,
      raw: true
    });
    
    const monthlyPurchases = await models['purchase-order'].findAll({
      where: { 
        tenantId,
        createdAt: { [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - 5)) }
      },
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'month'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'value']
      ],
      group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m')],
      order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });
    
    return {
      totalOrders: parseInt(orders[0]?.totalOrders || 0),
      pendingOrders,
      orderValue: parseFloat(orders[0]?.orderValue || 0),
      pendingDeliveries,
      topSuppliers: suppliers.map(supplier => ({
        supplierId: supplier.supplierId,
        name: supplier['Supplier.name'],
        orderCount: parseInt(supplier.orderCount || 0),
        totalValue: parseFloat(supplier.totalValue || 0)
      })),
      monthlyPurchases: monthlyPurchases.map(item => ({
        month: item.month,
        value: parseFloat(item.value || 0)
      }))
    };
  } catch (error) {
    console.error('Error getting purchasing data:', error);
    return null;
  }
}

/**
 * Mendapatkan data sales untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data sales
 */
async function getSalesData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock sales data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('sale') || !isModelAvailable('sale-detail') || !isModelAvailable('product')) {
      console.error('Required models not available for sales data');
      return null;
    }
    
    const sales = await models.sale.findAll({
      where: { tenantId },
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'salesCount'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'totalSales']
      ],
      raw: true
    });
    
    const totalSales = parseFloat(sales[0]?.totalSales || 0);
    const salesCount = parseInt(sales[0]?.salesCount || 0);
    
    const topProducts = await models['sale-detail'].findAll({
      where: { tenantId },
      attributes: [
        'productId',
        [Sequelize.fn('SUM', Sequelize.col('quantity')), 'quantity'],
        [Sequelize.fn('SUM', Sequelize.col('subtotal')), 'value']
      ],
      include: [{
        model: models.product,
        attributes: ['name'],
        required: true
      }],
      group: ['productId'],
      order: [[Sequelize.fn('SUM', Sequelize.col('subtotal')), 'DESC']],
      limit: 5,
      raw: true
    });
    
    const dailySales = await models.sale.findAll({
      where: { 
        tenantId,
        createdAt: { [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 29)) }
      },
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m-%d'), 'date'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'value'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'transactions']
      ],
      group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m-%d')],
      order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m-%d'), 'ASC']],
      raw: true
    });
    
    return {
      totalSales,
      salesCount,
      averageTransactionValue: salesCount ? totalSales / salesCount : 0,
      topProducts: topProducts.map(product => ({
        productId: product.productId,
        name: product['Product.name'],
        quantity: parseInt(product.quantity || 0),
        value: parseFloat(product.value || 0)
      })),
      dailySales: dailySales.map(item => ({
        date: item.date,
        value: parseFloat(item.value || 0),
        transactions: parseInt(item.transactions || 0)
      }))
    };
  } catch (error) {
    console.error('Error getting sales data:', error);
    return null;
  }
}

/**
 * Mendapatkan data employees untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data employees
 */
async function getEmployeesData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock employees data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('employee') || !isModelAvailable('attendance')) {
      console.error('Required models not available for employees data');
      return null;
    }
    
    const totalEmployees = await models.employee.count({
      where: { tenantId }
    });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await models.attendance.findAll({
      where: { 
        tenantId,
        date: today
      },
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });
    
    const present = attendance.find(a => a.status === 'present')?.count || 0;
    const absent = attendance.find(a => a.status === 'absent')?.count || 0;
    const leave = attendance.find(a => a.status === 'leave')?.count || 0;
    
    const departmentDistribution = await models.employee.findAll({
      where: { tenantId },
      attributes: [
        'department',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['department'],
      raw: true
    });
    
    const topPerformers = await models.employee.findAll({
      where: { tenantId },
      attributes: [
        'id',
        'name',
        'department',
        'performanceRating'
      ],
      order: [['performanceRating', 'DESC']],
      limit: 5,
      raw: true
    });
    
    return {
      totalEmployees,
      attendance: {
        present: parseInt(present),
        absent: parseInt(absent),
        leave: parseInt(leave),
        percentage: totalEmployees ? (parseInt(present) / totalEmployees) * 100 : 0
      },
      departmentDistribution: departmentDistribution.map(dept => ({
        department: dept.department,
        count: parseInt(dept.count || 0),
        percentage: totalEmployees ? (parseInt(dept.count || 0) / totalEmployees) * 100 : 0
      })),
      topPerformers: topPerformers.map(employee => ({
        employeeId: employee.id,
        name: employee.name,
        department: employee.department,
        performance: parseFloat(employee.performanceRating || 0)
      }))
    };
  } catch (error) {
    console.error('Error getting employees data:', error);
    return null;
  }
}

/**
 * Mendapatkan data schedule untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data schedule
 */
async function getScheduleData(tenantId) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock schedule data due to database connection issues');
      return null;
    }
    
    // Periksa ketersediaan model
    if (!isModelAvailable('appointment')) {
      console.error('Required models not available for schedule data');
      return null;
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayAppointments = await models.appointment.count({
      where: { 
        tenantId,
        date: today
      }
    });
    
    const upcomingAppointments = await models.appointment.count({
      where: { 
        tenantId,
        date: { [Op.gt]: today }
      }
    });
    
    const completedAppointments = await models.appointment.count({
      where: { 
        tenantId,
        date: today,
        status: 'completed'
      }
    });
    
    const cancelledAppointments = await models.appointment.count({
      where: { 
        tenantId,
        status: 'cancelled'
      }
    });
    
    const totalAppointments = await models.appointment.count({
      where: { tenantId }
    });
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    const appointmentsByDay = await models.appointment.findAll({
      where: { tenantId },
      attributes: [
        [Sequelize.fn('DAYOFWEEK', Sequelize.col('date')), 'dayOfWeek'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: [Sequelize.fn('DAYOFWEEK', Sequelize.col('date'))],
      raw: true
    });
    
    return {
      todayAppointments,
      upcomingAppointments,
      completedAppointments,
      cancellationRate: totalAppointments ? (cancelledAppointments / totalAppointments) * 100 : 0,
      appointmentsByDay: appointmentsByDay.map(item => ({
        day: dayNames[parseInt(item.dayOfWeek) - 1],
        count: parseInt(item.count || 0)
      }))
    };
  } catch (error) {
    console.error('Error getting schedule data:', error);
    return null;
  }
}

/**
 * Mendapatkan data terintegrasi untuk BI dashboard
 * @param {string} tenantId - ID tenant
 * @param {string} module - Nama modul (opsional)
 * @returns {Promise<Object>} - Data terintegrasi
 */
async function getIntegratedDashboardData(tenantId, module) {
  try {
    // Periksa koneksi database terlebih dahulu
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      console.log('Using mock integrated data due to database connection issues');
      return null;
    }
    
    if (module) {
      switch (module.toLowerCase()) {
        case 'finance':
          return await getFinancialData(tenantId);
        case 'inventory':
          return await getInventoryData(tenantId);
        case 'purchasing':
          return await getPurchasingData(tenantId);
        case 'sales':
          return await getSalesData(tenantId);
        case 'employees':
          return await getEmployeesData(tenantId);
        case 'schedule':
          return await getScheduleData(tenantId);
        default:
          return null;
      }
    }
    
    const [finance, inventory, purchasing, sales, employees, schedule] = await Promise.allSettled([
      getFinancialData(tenantId),
      getInventoryData(tenantId),
      getPurchasingData(tenantId),
      getSalesData(tenantId),
      getEmployeesData(tenantId),
      getScheduleData(tenantId)
    ]);
    
    return {
      finance: finance.status === 'fulfilled' ? finance.value : null,
      inventory: inventory.status === 'fulfilled' ? inventory.value : null,
      purchasing: purchasing.status === 'fulfilled' ? purchasing.value : null,
      sales: sales.status === 'fulfilled' ? sales.value : null,
      employees: employees.status === 'fulfilled' ? employees.value : null,
      schedule: schedule.status === 'fulfilled' ? schedule.value : null
    };
  } catch (error) {
    console.error('Error getting integrated dashboard data:', error);
    return null;
  }
}

module.exports = {
  getFinancialData,
  getInventoryData,
  getPurchasingData,
  getSalesData,
  getEmployeesData,
  getScheduleData,
  getIntegratedDashboardData
};
