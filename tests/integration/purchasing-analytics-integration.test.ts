import { NextApiRequest, NextApiResponse } from 'next';
import { createMocks } from 'node-mocks-http';
import suppliersHandler from '../../pages/api/purchasing/analytics/suppliers';
import productComparisonHandler from '../../pages/api/purchasing/analytics/product-comparison';

// Mock NextAuth
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn(() => Promise.resolve({
    user: {
      tenantId: 'test-tenant-123',
      id: 'user-123',
      email: 'test@example.com'
    }
  }))
}));

// Mock purchasing adapter
jest.mock('../../server/sequelize/adapters/purchasing-adapter', () => ({
  getSupplierAnalytics: jest.fn(() => Promise.resolve([
    {
      supplierId: 'sup001',
      supplierName: 'PT Kimia Farma',
      totalOrders: 45,
      totalAmount: 125000000,
      onTimeDelivery: 42,
      lateDelivery: 3,
      qualityIssues: 2,
      averageResponseTime: 1.2,
      performanceScore: 85.5,
      lastOrder: '2025-03-05',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2025-03-05T00:00:00Z'
    }
  ])),
  getProductComparison: jest.fn(() => Promise.resolve([
    {
      productId: 'prod001',
      productName: 'Paracetamol 500mg',
      genericName: 'Paracetamol',
      category: 'Analgesik',
      suppliers: [
        {
          supplierId: 'sup001',
          supplierName: 'PT Kimia Farma',
          currentPrice: 1180,
          previousPrice: 1200,
          priceChange: -1.67,
          lastUpdated: '2025-03-05',
          minimumOrderQty: 100,
          leadTimeDays: 3,
          availabilityStatus: 'available',
          qualityRating: 4.7,
          deliveryPerformance: 92.0
        }
      ]
    }
  ]))
}));

describe('Purchasing Analytics Integration Tests', () => {
  describe('/api/purchasing/analytics/suppliers', () => {
    it('should return supplier analytics data with authentication', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data).toHaveLength(1);
      expect(data.data[0]).toMatchObject({
        supplierId: 'sup001',
        supplierName: 'PT Kimia Farma',
        totalOrders: 45,
        performanceScore: 85.5
      });
    });

    it('should handle supplier filtering by ID', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { supplierId: 'sup001' },
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
    });

    it('should return 401 for unauthenticated requests', async () => {
      // Mock unauthenticated session
      const { getServerSession } = require('next-auth/next');
      getServerSession.mockResolvedValueOnce(null);

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET'
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(401);
      const data = JSON.parse(res._getData());
      expect(data.error).toBe('Unauthorized');
    });

    it('should return 405 for non-GET methods', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST'
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.error).toBe('Method not allowed');
    });
  });

  describe('/api/purchasing/analytics/product-comparison', () => {
    it('should return product comparison data with authentication', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await productComparisonHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data).toHaveLength(1);
      expect(data.data[0]).toMatchObject({
        productId: 'prod001',
        productName: 'Paracetamol 500mg',
        suppliers: expect.arrayContaining([
          expect.objectContaining({
            supplierId: 'sup001',
            supplierName: 'PT Kimia Farma',
            currentPrice: 1180
          })
        ])
      });
    });

    it('should handle product filtering', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { 
          productId: 'prod001',
          search: 'paracetamol',
          category: 'analgesik',
          minSuppliers: '2'
        },
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await productComparisonHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
    });

    it('should return 401 for unauthenticated requests', async () => {
      // Mock unauthenticated session
      const { getServerSession } = require('next-auth/next');
      getServerSession.mockResolvedValueOnce(null);

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET'
      });

      await productComparisonHandler(req, res);

      expect(res._getStatusCode()).toBe(401);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.message).toBe('Authentication required');
    });

    it('should fallback to mock data on adapter error', async () => {
      // Mock adapter error
      const { getProductComparison } = require('../../server/sequelize/adapters/purchasing-adapter');
      getProductComparison.mockRejectedValueOnce(new Error('Database connection failed'));

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await productComparisonHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.isMock).toBe(true);
    });
  });

  describe('Cross-module Integration', () => {
    it('should validate tenant scoping across modules', async () => {
      const testTenantId = 'test-tenant-456';
      
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': testTenantId
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      
      // Verify adapter was called with correct tenant ID
      const { getSupplierAnalytics } = require('../../server/sequelize/adapters/purchasing-adapter');
      expect(getSupplierAnalytics).toHaveBeenCalledWith(testTenantId, undefined);
    });

    it('should handle timeout scenarios gracefully', async () => {
      // Mock timeout scenario
      const { getSupplierAnalytics } = require('../../server/sequelize/adapters/purchasing-adapter');
      getSupplierAnalytics.mockImplementationOnce(() => 
        new Promise((resolve) => setTimeout(resolve, 15000))
      );

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.isMock).toBe(true);
    });
  });

  describe('Input Validation', () => {
    it('should validate supplier ID format', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { supplierId: 'invalid-id-format-with-special-chars-@#$' },
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await suppliersHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      // Should still work but with sanitized input
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
    });

    it('should validate product comparison filters', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { 
          minSuppliers: 'not-a-number',
          category: 'valid-category',
          search: 'valid search term'
        },
        headers: {
          'x-tenant-id': 'test-tenant-123'
        }
      });

      await productComparisonHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
    });
  });
});
