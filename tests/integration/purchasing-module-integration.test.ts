/**
 * Comprehensive Integration Test Suite for FARMANESIA-EVO Purchasing Module
 * Tests all API endpoints, CRUD operations, and cross-module integration
 */

import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';

const BASE_URL = 'http://localhost:7072';

describe('Purchasing Module Integration Tests', () => {
  
  describe('Suppliers API', () => {
    test('GET /api/purchasing/suppliers - should return suppliers list', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.suppliers).toBeDefined();
      expect(Array.isArray(data.suppliers)).toBe(true);
      expect(data.suppliers.length).toBeGreaterThan(0);
      expect(data.pagination).toBeDefined();
    });

    test('GET /api/purchasing/suppliers with search filter', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers?search=kimia`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.suppliers).toBeDefined();
      expect(data.suppliers.some((s: any) => s.name.toLowerCase().includes('kimia'))).toBe(true);
    });

    test('POST /api/purchasing/suppliers - should create new supplier', async () => {
      const newSupplier = {
        name: 'PT Test Supplier',
        email: 'test@supplier.com',
        phone: '021-12345678',
        address: 'Jl. Test No. 123',
        contactPerson: 'Test Person'
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSupplier)
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.id).toBeDefined();
      expect(data.name).toBe(newSupplier.name);
    });
  });

  describe('Purchase Orders API', () => {
    test('GET /api/purchasing/purchase-orders - should return orders list', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.orders).toBeDefined();
      expect(Array.isArray(data.orders)).toBe(true);
      expect(data.orders.length).toBeGreaterThan(0);
      expect(data.pagination).toBeDefined();
    });

    test('GET /api/purchasing/purchase-orders with status filter', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders?status=pending`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.orders).toBeDefined();
      expect(data.orders.every((o: any) => o.status === 'pending')).toBe(true);
    });

    test('POST /api/purchasing/purchase-orders - should create new purchase order', async () => {
      const newOrder = {
        supplierName: 'PT Test Supplier',
        supplierId: 'SUP-TEST',
        expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Test order creation',
        items: [
          { productId: 'PRD-TEST', productName: 'Test Product', quantity: 10, price: 5000 }
        ]
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.id).toBeDefined();
      expect(data.supplierName).toBe(newOrder.supplierName);
      expect(data.totalAmount).toBe(50000);
    });
  });

  describe('Dashboard API', () => {
    test('GET /api/purchasing/dashboard - should return dashboard data', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/dashboard`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.stats).toBeDefined();
      expect(data.stats.pendingOrders).toBeDefined();
      expect(data.stats.inDelivery).toBeDefined();
      expect(data.stats.totalValue).toBeDefined();
      expect(data.stats.lowStock).toBeDefined();
      expect(data.defekta).toBeDefined();
      expect(data.defekta.suppliers).toBeDefined();
    });

    test('Dashboard stats should have valid numeric values', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/dashboard`);
      const data = await response.json();
      
      expect(typeof data.stats.pendingOrders).toBe('number');
      expect(typeof data.stats.inDelivery).toBe('number');
      expect(typeof data.stats.totalValue).toBe('number');
      expect(typeof data.stats.lowStock).toBe('number');
      expect(data.stats.pendingOrders).toBeGreaterThanOrEqual(0);
      expect(data.stats.totalValue).toBeGreaterThan(0);
    });
  });

  describe('Defecta API', () => {
    test('GET /api/purchasing/defecta - should return defecta items', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/defecta`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.items).toBeDefined();
      expect(Array.isArray(data.items)).toBe(true);
      expect(data.total).toBeDefined();
      expect(data.items.length).toBeGreaterThan(0);
    });

    test('GET /api/purchasing/defecta with priority filter', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/defecta?priority=high`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.items).toBeDefined();
      expect(data.items.every((item: any) => item.priority === 'high')).toBe(true);
    });

    test('POST /api/purchasing/defecta - should create new defecta item', async () => {
      const newDefecta = {
        productId: 'PRD-TEST',
        productName: 'Test Defecta Product',
        sku: 'TST-001',
        quantity: 50,
        price: 2500,
        priority: 'medium',
        supplier: 'PT Test Supplier',
        currentStock: 5,
        minimumStock: 25,
        reorderPoint: 15
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/defecta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDefecta)
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.id).toBeDefined();
      expect(data.productName).toBe(newDefecta.productName);
      expect(data.status).toBe('pending');
    });
  });

  describe('Receipts API', () => {
    test('GET /api/purchasing/receipts - should return receipts list', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/receipts`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.total).toBeDefined();
    });

    test('POST /api/purchasing/receipts - should create new receipt', async () => {
      const newReceipt = {
        purchase_order_id: 'PO-20250408-001',
        supplier_id: 'SUP-001',
        delivery_note_number: 'DN-TEST-001',
        invoice_number: 'INV-TEST-001',
        notes: 'Test receipt creation',
        items: [
          {
            product_id: 'PRD-001',
            product_name: 'Test Product',
            quantity_received: 100,
            unit_cost: 2500,
            quantity_accepted: 100,
            quantity_rejected: 0
          }
        ]
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt)
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBeDefined();
      expect(data.data.purchase_order_id).toBe(newReceipt.purchase_order_id);
    });

    test('POST /api/purchasing/receipts - should validate required fields', async () => {
      const invalidReceipt = {
        supplier_id: 'SUP-001',
        items: []
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidReceipt)
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain('required');
    });
  });

  describe('Cross-Module Integration', () => {
    test('Purchase order creation should include proper financial data structure', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      const order = data.orders[0];
      expect(order.totalAmount).toBeDefined();
      expect(typeof order.totalAmount).toBe('number');
      expect(order.paymentStatus).toBeDefined();
      expect(['paid', 'unpaid', 'partial']).toContain(order.paymentStatus);
    });

    test('Defecta items should reference inventory products', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/defecta`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      const defectaItem = data.items[0];
      expect(defectaItem.productId).toBeDefined();
      expect(defectaItem.productName).toBeDefined();
      expect(defectaItem.currentStock).toBeDefined();
      expect(defectaItem.minimumStock).toBeDefined();
      expect(typeof defectaItem.currentStock).toBe('number');
      expect(typeof defectaItem.minimumStock).toBe('number');
    });

    test('Receipt creation should support inventory updates', async () => {
      const newReceipt = {
        purchase_order_id: 'PO-20250408-001',
        supplier_id: 'SUP-001',
        delivery_note_number: 'DN-TEST-002',
        invoice_number: 'INV-TEST-002',
        items: [
          {
            product_id: 'PRD-001',
            product_name: 'Test Product',
            quantity_received: 50,
            unit_cost: 3000,
            quantity_accepted: 50,
            quantity_rejected: 0
          }
        ]
      };

      const response = await fetch(`${BASE_URL}/api/purchasing/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt)
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.data.items[0].quantity_accepted).toBe(50);
      expect(data.data.total_amount).toBe(150000);
    });
  });

  describe('Data Consistency and Validation', () => {
    test('All API responses should have consistent structure', async () => {
      const endpoints = [
        '/api/purchasing/suppliers',
        '/api/purchasing/purchase-orders',
        '/api/purchasing/dashboard',
        '/api/purchasing/defecta',
        '/api/purchasing/receipts'
      ];

      for (const endpoint of endpoints) {
        const response = await fetch(`${BASE_URL}${endpoint}`);
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toContain('application/json');
      }
    });

    test('Red-orange theme colors should be consistent', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders`);
      const data = await response.json();
      
      const order = data.orders[0];
      expect(order.statusColor).toBeDefined();
      expect(order.paymentStatusColor).toBeDefined();
      
      // Verify red-orange color scheme
      const validColors = ['#f97316', '#ef4444', '#fb923c', '#a86f3e'];
      expect(validColors).toContain(order.statusColor);
      expect(validColors).toContain(order.paymentStatusColor);
    });

    test('Date fields should be in ISO format', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/purchase-orders`);
      const data = await response.json();
      
      const order = data.orders[0];
      expect(order.orderDate).toBeDefined();
      expect(order.expectedDeliveryDate).toBeDefined();
      
      // Verify ISO date format
      expect(new Date(order.orderDate).toISOString()).toBe(order.orderDate);
      expect(new Date(order.expectedDeliveryDate).toISOString()).toBe(order.expectedDeliveryDate);
    });
  });

  describe('Error Handling', () => {
    test('Invalid HTTP methods should return 405', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers`, {
        method: 'PATCH'
      });
      expect(response.status).toBe(405);
    });

    test('Malformed JSON should return 400', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'invalid json'
      });
      expect(response.status).toBe(400);
    });

    test('Missing required fields should return validation errors', async () => {
      const response = await fetch(`${BASE_URL}/api/purchasing/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('required');
    });
  });
});

// Performance and Load Testing
describe('Purchasing Module Performance Tests', () => {
  test('API responses should be fast (< 1000ms)', async () => {
    const startTime = Date.now();
    const response = await fetch(`${BASE_URL}/api/purchasing/dashboard`);
    const endTime = Date.now();
    
    expect(response.status).toBe(200);
    expect(endTime - startTime).toBeLessThan(1000);
  });

  test('Pagination should handle large datasets efficiently', async () => {
    const response = await fetch(`${BASE_URL}/api/purchasing/suppliers?limit=100`);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.pagination.limit).toBe(100);
    expect(data.suppliers.length).toBeLessThanOrEqual(100);
  });
});
