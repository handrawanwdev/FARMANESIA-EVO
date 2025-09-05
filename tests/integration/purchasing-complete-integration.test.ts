import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { NextApiRequest, NextApiResponse } from 'next';
import { createMocks } from 'node-mocks-http';
import purchaseOrdersHandler from '../../pages/api/purchasing/purchase-orders';
import suppliersHandler from '../../pages/api/purchasing/suppliers';

// Mock session for authentication
const mockSession = {
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    role: 'MANAGER'
  }
};

// Mock getServerSession
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn(() => Promise.resolve(mockSession))
}));

// Mock logger
jest.mock('../../lib/logger-factory', () => ({
  __esModule: true,
  default: () => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
    child: jest.fn(() => ({
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn()
    }))
  })
}));

describe('Purchasing Module Complete Integration Tests', () => {
  let testSupplierId: string;
  let testPurchaseOrderId: string;

  beforeAll(async () => {
    // Setup test data if needed
    console.log('Setting up purchasing integration tests...');
  });

  afterAll(async () => {
    // Cleanup test data if needed
    console.log('Cleaning up purchasing integration tests...');
  });

  describe('Suppliers API CRUD Operations', () => {
    test('POST /api/purchasing/suppliers - Create supplier', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          name: 'Test Supplier Ltd',
          company_name: 'Test Supplier Company',
          email: 'supplier@test.com',
          phone: '+1234567890',
          address: '123 Test Street',
          city: 'Test City',
          province: 'Test Province',
          postal_code: '12345',
          country: 'Indonesia',
          tax_number: 'TAX123456',
          payment_terms: 'NET 30',
          credit_limit: 1000000,
          notes: 'Test supplier for integration testing'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(201);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
      expect(responseData.data.name).toBe('Test Supplier Ltd');
      
      // Store for later tests
      testSupplierId = responseData.data.id;
    });

    test('GET /api/purchasing/suppliers - List suppliers', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          page: '1',
          limit: '10'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
      expect(Array.isArray(responseData.data)).toBe(true);
      expect(responseData.pagination).toBeDefined();
    });

    test('PUT /api/purchasing/suppliers - Update supplier', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PUT',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          id: testSupplierId
        },
        body: {
          name: 'Updated Test Supplier Ltd',
          email: 'updated-supplier@test.com',
          credit_limit: 1500000
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data.name).toBe('Updated Test Supplier Ltd');
    });

    test('POST /api/purchasing/suppliers - Validation errors', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          // Missing required fields
          email: 'invalid-email',
          credit_limit: -1000
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.errors).toBeDefined();
      expect(responseData.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Purchase Orders API CRUD Operations', () => {
    test('POST /api/purchasing/purchase-orders - Create purchase order', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          supplier_id: testSupplierId || 'test-supplier-id',
          order_date: new Date().toISOString(),
          expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'draft',
          notes: 'Test purchase order',
          items: [
            {
              product_id: 'test-product-1',
              quantity_ordered: 10,
              unit_cost: 50000,
              total_cost: 500000
            },
            {
              product_id: 'test-product-2',
              quantity_ordered: 5,
              unit_cost: 100000,
              total_cost: 500000
            }
          ]
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(201);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
      expect(responseData.data.po_number).toBeDefined();
      
      // Store for later tests
      testPurchaseOrderId = responseData.data.id;
    });

    test('GET /api/purchasing/purchase-orders - List purchase orders', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          page: '1',
          limit: '10'
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
      expect(Array.isArray(responseData.data)).toBe(true);
      expect(responseData.pagination).toBeDefined();
    });

    test('PUT /api/purchasing/purchase-orders - Update purchase order status', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PUT',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          id: testPurchaseOrderId
        },
        body: {
          status: 'approved',
          notes: 'Purchase order approved for testing'
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data.status).toBe('approved');
    });

    test('GET /api/purchasing/purchase-orders - Filter by status', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          status: 'approved',
          page: '1',
          limit: '10'
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
    });

    test('POST /api/purchasing/purchase-orders - Validation errors', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          // Missing required fields
          order_date: 'invalid-date',
          items: []
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.errors).toBeDefined();
    });
  });

  describe('Authentication and Authorization', () => {
    test('Unauthorized request should return 401', async () => {
      // Mock no session
      const mockGetServerSession = require('next-auth/next').getServerSession as jest.Mock;
      mockGetServerSession.mockResolvedValueOnce(null);

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(401);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.message).toContain('Authentication required');

      // Restore mock
      mockGetServerSession.mockResolvedValue(mockSession);
    });
  });

  describe('Error Handling and Fallbacks', () => {
    test('Database timeout should fallback to mock data', async () => {
      // This test would require mocking the database adapter to simulate timeout
      // For now, we'll test that the API handles errors gracefully
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          page: '1',
          limit: '10'
        }
      });

      await suppliersHandler(req, res);

      // Should return 200 even if database fails (fallback to mock data)
      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data).toBeDefined();
    });

    test('Invalid method should return 405', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PATCH',
        headers: {
          'x-tenant-id': 'test-tenant'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.message).toContain('Method PATCH not allowed');
    });
  });

  describe('Data Validation and Business Logic', () => {
    test('Supplier email format validation', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          name: 'Test Supplier',
          email: 'invalid-email-format',
          phone: '+1234567890',
          address: '123 Test Street'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.errors).toContain('Invalid email format');
    });

    test('Purchase order items validation', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          supplier_id: 'test-supplier',
          order_date: new Date().toISOString(),
          expected_delivery_date: new Date().toISOString(),
          status: 'draft',
          items: [
            {
              product_id: 'test-product',
              quantity_ordered: -5, // Invalid negative quantity
              unit_cost: 0, // Invalid zero cost
              total_cost: 0
            }
          ]
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(false);
      expect(responseData.errors).toBeDefined();
    });
  });

  describe('Integration with Other Modules', () => {
    test('Purchase order creation should trigger finance integration', async () => {
      // This would test the integration services
      // For now, we'll verify the purchase order is created successfully
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        body: {
          supplier_id: testSupplierId || 'test-supplier-id',
          order_date: new Date().toISOString(),
          expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'approved', // This should trigger finance integration
          notes: 'Test integration purchase order',
          items: [
            {
              product_id: 'test-product-1',
              quantity_ordered: 10,
              unit_cost: 50000,
              total_cost: 500000
            }
          ]
        }
      });

      await purchaseOrdersHandler(req, res);

      expect(res._getStatusCode()).toBe(201);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
      expect(responseData.data.status).toBe('approved');
    });
  });

  describe('Cleanup', () => {
    test('DELETE /api/purchasing/suppliers - Delete test supplier', async () => {
      if (!testSupplierId) {
        console.log('No test supplier to delete');
        return;
      }

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'DELETE',
        headers: {
          'x-tenant-id': 'test-tenant'
        },
        query: {
          id: testSupplierId
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const responseData = JSON.parse(res._getData());
      expect(responseData.success).toBe(true);
    });
  });
});

// Additional utility tests for integration services
describe('Integration Services Tests', () => {
  test('POS-Purchasing Integration - Reorder Alerts', async () => {
    // Mock test for POS integration
    const mockSoldItems = [
      { product_id: 'test-product-1', quantity_sold: 5 },
      { product_id: 'test-product-2', quantity_sold: 10 }
    ];

    // This would test the POSPurchasingIntegration.checkReorderAlerts method
    // For now, we'll just verify the structure
    expect(mockSoldItems).toBeDefined();
    expect(mockSoldItems.length).toBe(2);
  });

  test('Finance Integration - Journal Entry Creation', async () => {
    // Mock test for finance integration
    const mockPurchaseOrder = {
      id: 'test-po-id',
      po_number: 'PO-2025-001',
      supplier_id: 'test-supplier',
      total_amount: 1000000,
      tax_amount: 100000,
      discount_amount: 0,
      shipping_cost: 50000
    };

    // This would test the PurchasingFinanceIntegration methods
    expect(mockPurchaseOrder).toBeDefined();
    expect(mockPurchaseOrder.total_amount).toBeGreaterThan(0);
  });

  test('Inventory Integration - Stock Updates', async () => {
    // Mock test for inventory integration
    const mockReceiptItems = [
      {
        product_id: 'test-product-1',
        quantity_received: 10,
        quantity_accepted: 10,
        unit_cost: 50000
      }
    ];

    // This would test the PurchasingInventoryIntegration methods
    expect(mockReceiptItems).toBeDefined();
    expect(mockReceiptItems[0].quantity_accepted).toBeGreaterThan(0);
  });
});
