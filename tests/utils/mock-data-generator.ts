/**
 * Mock Data Generator for FARMANESIA-EVO System testing
 * 
 * This utility creates realistic test data for all modules while maintaining
 * the system's red-orange color scheme and design preferences.
 */
export class CreateMockData {
  private tenantId: string;
  
  // Red-orange color palette constants matching the system's design
  private readonly COLORS = {
    RED: '#ef4444',           // Primary red
    ORANGE: '#f97316',        // Primary orange
    LIGHT_ORANGE: '#fb923c',  // Light orange for secondary elements
    DARK_RED: '#b91c1c',      // Dark red for important elements
    BROWN_ORANGE: '#a86f3e',  // Brown-orange for tertiary elements
  };

  constructor(tenantId: string = 'test-tenant') {
    this.tenantId = tenantId;
  }

  /**
   * Generate a unique ID with prefix
   */
  private generateId(prefix: string, length: number = 6): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${timestamp}${random}`.substring(0, length + prefix.length + 1);
  }

  /**
   * Create mock products for testing
   */
  async createProducts(count: number = 10): Promise<any[]> {
    const categories = ['Analgesic', 'Antibiotic', 'Antiseptic', 'Vitamin', 'Supplement'];
    const statuses = [
      { name: 'In Stock', color: this.COLORS.RED },
      { name: 'Low Stock', color: this.COLORS.ORANGE },
      { name: 'Out of Stock', color: this.COLORS.DARK_RED }
    ];
    
    const products = [];
    
    for (let i = 0; i < count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const stockQuantity = status.name === 'Out of Stock' ? 0 : 
                           status.name === 'Low Stock' ? Math.floor(Math.random() * 10) + 1 : 
                           Math.floor(Math.random() * 100) + 20;
      
      products.push({
        id: this.generateId('PRD'),
        name: `Test Product ${i + 1}`,
        category,
        subcategory: `${category} Type ${Math.floor(Math.random() * 3) + 1}`,
        price: Math.floor(Math.random() * 100000) + 5000,
        stockQuantity,
        status: status.name,
        statusColor: status.color,
        description: `Test product description for product ${i + 1}`,
        tenantId: this.tenantId,
        createdAt: new Date().toISOString()
      });
    }
    
    return products;
  }

  /**
   * Create mock customers for testing
   */
  async createCustomers(count: number = 10): Promise<any[]> {
    const customers = [];
    
    for (let i = 0; i < count; i++) {
      customers.push({
        id: this.generateId('CST'),
        name: `Test Customer ${i + 1}`,
        phone: `08${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
        email: `customer${i + 1}@test.com`,
        address: `Test Address ${i + 1}`,
        membershipType: Math.random() > 0.7 ? 'Premium' : 'Regular',
        membershipColor: Math.random() > 0.7 ? this.COLORS.RED : this.COLORS.ORANGE,
        points: Math.floor(Math.random() * 1000),
        tenantId: this.tenantId,
        createdAt: new Date().toISOString()
      });
    }
    
    return customers;
  }

  /**
   * Create mock suppliers for testing
   */
  async createSuppliers(count: number = 5): Promise<any[]> {
    const suppliers = [];
    
    for (let i = 0; i < count; i++) {
      suppliers.push({
        id: this.generateId('SUP'),
        name: `Test Supplier ${i + 1}`,
        contactPerson: `Contact Person ${i + 1}`,
        phone: `08${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
        email: `supplier${i + 1}@test.com`,
        address: `Test Supplier Address ${i + 1}`,
        status: Math.random() > 0.2 ? 'Active' : 'Inactive',
        statusColor: Math.random() > 0.2 ? this.COLORS.RED : this.COLORS.LIGHT_ORANGE,
        tenantId: this.tenantId,
        createdAt: new Date().toISOString()
      });
    }
    
    return suppliers;
  }

  /**
   * Create mock shifts for testing
   */
  async createShifts(count: number = 5): Promise<any[]> {
    const roles = ['CASHIER', 'PHARMACIST', 'STAFF'];
    const statuses = [
      { name: 'active', color: this.COLORS.RED },
      { name: 'scheduled', color: this.COLORS.ORANGE },
      { name: 'completed', color: this.COLORS.BROWN_ORANGE },
      { name: 'cancelled', color: this.COLORS.LIGHT_ORANGE }
    ];
    
    const shifts = [];
    const now = new Date();
    
    for (let i = 0; i < count; i++) {
      const role = roles[Math.floor(Math.random() * roles.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const startTime = new Date(now);
      startTime.setHours(now.getHours() + Math.floor(Math.random() * 48) - 24);
      
      const endTime = new Date(startTime);
      endTime.setHours(startTime.getHours() + 8);
      
      shifts.push({
        id: this.generateId('SH'),
        userId: this.generateId('U'),
        userName: `Test User ${i + 1}`,
        userRole: role,
        branchId: this.generateId('BR'),
        branchName: `Test Branch ${i % 3 + 1}`,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        status: status.name,
        statusColor: status.color,
        notes: `Test shift notes ${i + 1}`,
        tenantId: this.tenantId,
        createdAt: new Date().toISOString()
      });
    }
    
    return shifts;
  }

  /**
   * Create mock approvals for testing
   */
  async createApprovals(count: number = 5): Promise<any> {
    const types = ['stock_opname', 'purchase_order', 'schedule_change', 'discount_program', 'product_return'];
    const urgencies = [
      { name: 'high', color: this.COLORS.RED },
      { name: 'medium', color: this.COLORS.ORANGE },
      { name: 'low', color: this.COLORS.LIGHT_ORANGE }
    ];
    const statuses = [
      { name: 'pending', color: this.COLORS.ORANGE },
      { name: 'approved', color: this.COLORS.RED },
      { name: 'rejected', color: this.COLORS.DARK_RED }
    ];
    
    const pending = [];
    const recent = [];
    
    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const urgency = urgencies[Math.floor(Math.random() * urgencies.length)];
      const submittedAt = new Date();
      submittedAt.setHours(submittedAt.getHours() - Math.floor(Math.random() * 24));
      
      // Create pending approvals
      pending.push({
        id: this.generateId(type.substring(0, 4).toUpperCase()),
        type,
        name: `Test ${type.replace('_', ' ')} ${i + 1}`,
        submittedBy: `Test User ${i + 1}`,
        submitterRole: Math.random() > 0.5 ? 'Apoteker' : 'Staff',
        submittedAt: submittedAt.toISOString(),
        status: 'pending',
        statusColor: this.COLORS.ORANGE,
        urgency: urgency.name,
        urgencyColor: urgency.color,
        notes: `Test approval notes ${i + 1}`,
        summary: `Test summary ${i + 1}`,
        tenantId: this.tenantId
      });
      
      // Create recent approvals (approved/rejected)
      const status = statuses[Math.floor(Math.random() * (statuses.length - 1)) + 1]; // Skip pending
      const approvedAt = new Date(submittedAt);
      approvedAt.setHours(approvedAt.getHours() + Math.floor(Math.random() * 5) + 1);
      
      recent.push({
        id: this.generateId(type.substring(0, 4).toUpperCase()),
        type,
        name: `Test ${type.replace('_', ' ')} ${i + count + 1}`,
        submittedBy: `Test User ${i + count + 1}`,
        submitterRole: Math.random() > 0.5 ? 'Apoteker' : 'Staff',
        submittedAt: submittedAt.toISOString(),
        approvedBy: 'Test Manager',
        approvedAt: approvedAt.toISOString(),
        status: status.name,
        statusColor: status.color,
        notes: `Test approval notes ${i + count + 1}`,
        summary: `Test summary ${i + count + 1}`,
        tenantId: this.tenantId
      });
    }
    
    return {
      pending,
      recent
    };
  }

  /**
   * Create mock purchase orders for testing
   */
  async createPurchaseOrders(count: number = 5): Promise<any[]> {
    const statuses = [
      { name: 'pending', color: this.COLORS.ORANGE },
      { name: 'approved', color: this.COLORS.RED },
      { name: 'delivered', color: this.COLORS.BROWN_ORANGE },
      { name: 'cancelled', color: this.COLORS.LIGHT_ORANGE }
    ];
    
    const paymentStatuses = [
      { name: 'unpaid', color: this.COLORS.RED },
      { name: 'partial', color: this.COLORS.LIGHT_ORANGE },
      { name: 'paid', color: this.COLORS.BROWN_ORANGE }
    ];
    
    const orders = [];
    const now = new Date();
    
    for (let i = 0; i < count; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const paymentStatus = paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)];
      const orderDate = new Date(now);
      orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 10));
      
      const expectedDeliveryDate = new Date(orderDate);
      expectedDeliveryDate.setDate(orderDate.getDate() + 7);
      
      // Generate 3-5 items per order
      const itemCount = Math.floor(Math.random() * 3) + 3;
      const items = [];
      let totalAmount = 0;
      
      for (let j = 0; j < itemCount; j++) {
        const quantity = Math.floor(Math.random() * 100) + 50;
        const price = Math.floor(Math.random() * 50000) + 1000;
        const total = quantity * price;
        totalAmount += total;
        
        items.push({
          id: String(j + 1),
          productId: this.generateId('PRD'),
          productName: `Test Product ${j + 1}`,
          quantity,
          price,
          total
        });
      }
      
      orders.push({
        id: this.generateId('PO'),
        supplierId: this.generateId('SUP'),
        supplierName: `Test Supplier ${i + 1}`,
        orderDate: orderDate.toISOString(),
        expectedDeliveryDate: expectedDeliveryDate.toISOString(),
        totalAmount,
        status: status.name,
        statusColor: status.color,
        paymentStatus: paymentStatus.name,
        paymentStatusColor: paymentStatus.color,
        createdBy: `Test User ${i + 1}`,
        notes: `Test purchase order notes ${i + 1}`,
        items,
        tenantId: this.tenantId
      });
    }
    
    return orders;
  }

  /**
   * Create mock financial data for testing
   */
  async createFinancialData(): Promise<any> {
    return {
      financialData: {
        totalIncome: Math.floor(Math.random() * 10000000) + 5000000,
        totalExpenses: Math.floor(Math.random() * 5000000) + 2000000,
        netProfit: Math.floor(Math.random() * 5000000) + 1000000,
        cashOnHand: Math.floor(Math.random() * 8000000) + 3000000,
        accountsReceivable: Math.floor(Math.random() * 4000000) + 1000000,
        accountsPayable: Math.floor(Math.random() * 3000000) + 1000000,
        assetValue: Math.floor(Math.random() * 12000000) + 8000000,
        inventoryValue: Math.floor(Math.random() * 9000000) + 5000000
      },
      invoiceDebtData: {
        totalUnpaid: Math.floor(Math.random() * 8000000) + 3000000,
        overdueInvoices: Math.floor(Math.random() * 4000000) + 1000000,
        upcomingDue: Math.floor(Math.random() * 4000000) + 2000000,
        totalInvoices: Math.floor(Math.random() * 20) + 10,
        overdueCount: Math.floor(Math.random() * 10) + 3,
        criticalOverdue: Math.floor(Math.random() * 5) + 1
      },
      partialPaymentData: Array.from({ length: 4 }, (_, i) => {
        const total = Math.floor(Math.random() * 3000000) + 1000000;
        const paid = Math.floor(Math.random() * total);
        const percentage = Math.round((paid / total) * 100);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 30) + 5);
        
        return {
          id: this.generateId('INV'),
          supplier: `Test Supplier ${i + 1}`,
          total,
          paid,
          percentage,
          dueDate: dueDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
        };
      }),
      branches: Array.from({ length: 3 }, (_, i) => ({
        id: this.generateId('BR'),
        name: `Cabang Test ${i + 1}`
      })),
      recentTransactions: Array.from({ length: 5 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const isIncome = Math.random() > 0.4;
        
        return {
          id: this.generateId('TR'),
          date: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          description: isIncome ? 'Penjualan Obat' : 'Pembayaran Supplier',
          amount: Math.floor(Math.random() * 2000000) + 500000,
          type: isIncome ? 'income' : 'expense',
          category: isIncome ? 'Penjualan' : 'Supplier'
        };
      }),
      tenantId: this.tenantId
    };
  }
}
