import { NextApiRequest, NextApiResponse } from 'next';
import productsHandler from '@/pages/api/inventory/products';
import { createMockRequestResponse, createMockApiContext } from '../../utils/test-utils';
import { ApiContext } from '@/utils/api-utils';

// Mock the withApiHandler to directly expose the handler function
jest.mock('@/utils/api-utils', () => {
  const originalModule = jest.requireActual('@/utils/api-utils');
  return {
    ...originalModule,
    withApiHandler: (handler: Function) => async (req: NextApiRequest, res: NextApiResponse) => {
      const context = createMockApiContext();
      return handler(req, res, context);
    }
  };
});

describe('Products API Endpoint', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test GET request for product list
  test('GET /api/inventory/products returns product list with pagination', async () => {
    // Setup mock database response
    const mockProducts = [
      { 
        id: 'PRD001', 
        name: 'Paracetamol 500mg',
        category: 'Analgesic', 
        price: 15000,
        stock_quantity: 100
      },
      {
        id: 'PRD002',
        name: 'Amoxicillin 500mg',
        category: 'Antibiotic',
        price: 25000,
        stock_quantity: 75
      }
    ];
    
    const mockContext = createMockApiContext();
    mockContext.db.query.mockImplementationOnce(() => mockProducts);
    mockContext.db.query.mockImplementationOnce(() => [{ count: 2 }]);

    const { req, res } = createMockRequestResponse({
      method: 'GET',
      query: { page: '1', limit: '10' }
    });

    // Call the API handler directly with our mocked context
    await productsHandler(req, res);

    // Assert the response
    expect(res.statusCode).toBe(200);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(true);
    expect(responseData.data.products).toHaveLength(2);
    expect(responseData.data.pagination.total).toBe(2);
  });

  // Test GET request for a single product
  test('GET /api/inventory/products/:id returns a single product', async () => {
    const mockProduct = {
      id: 'PRD001',
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      price: 15000,
      stock_quantity: 100,
      tenant_id: 'test-tenant'
    };
    
    const mockContext = createMockApiContext();
    mockContext.db.getById.mockImplementationOnce(() => mockProduct);

    const { req, res } = createMockRequestResponse({
      method: 'GET',
      query: { id: 'PRD001' }
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(200);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(true);
    expect(responseData.data.id).toBe('PRD001');
    expect(responseData.data.name).toBe('Paracetamol 500mg');
  });

  // Test POST request to create a product
  test('POST /api/inventory/products creates a new product', async () => {
    const newProduct = {
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      price: 15000,
      stockQuantity: 100,
      description: 'Pain reliever and fever reducer'
    };
    
    const mockContext = createMockApiContext();
    mockContext.db.insert.mockImplementationOnce(() => ({
      ...newProduct,
      id: 'PRD001',
      tenant_id: 'test-tenant',
      created_at: new Date().toISOString()
    }));

    const { req, res } = createMockRequestResponse({
      method: 'POST',
      body: newProduct
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(201);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(true);
    expect(responseData.data.name).toBe('Paracetamol 500mg');
    expect(responseData.data.id).toBeDefined();
  });

  // Test PUT request to update a product
  test('PUT /api/inventory/products/:id updates an existing product', async () => {
    const updatedProduct = {
      id: 'PRD001',
      name: 'Paracetamol 500mg',
      price: 16000, // Updated price
      stockQuantity: 120 // Updated stock
    };
    
    const mockContext = createMockApiContext();
    mockContext.db.getById.mockImplementationOnce(() => ({
      id: 'PRD001',
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      price: 15000,
      stock_quantity: 100,
      tenant_id: 'test-tenant'
    }));
    
    mockContext.db.update.mockImplementationOnce(() => true);
    
    mockContext.db.getById.mockImplementationOnce(() => ({
      id: 'PRD001',
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      price: 16000,
      stock_quantity: 120,
      tenant_id: 'test-tenant'
    }));

    const { req, res } = createMockRequestResponse({
      method: 'PUT',
      body: updatedProduct
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(200);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(true);
    expect(responseData.data.price).toBe(16000);
    expect(responseData.data.stockQuantity).toBe(120);
  });

  // Test Error Handling - Product Not Found
  test('GET /api/inventory/products/:id returns 404 for non-existent product', async () => {
    const mockContext = createMockApiContext();
    mockContext.db.getById.mockImplementationOnce(() => null);

    const { req, res } = createMockRequestResponse({
      method: 'GET',
      query: { id: 'NON-EXISTENT' }
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(404);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(false);
    expect(responseData.error.message).toContain('not found');
  });

  // Test Error Handling - Validation Error
  test('POST /api/inventory/products returns 400 for invalid data', async () => {
    const invalidProduct = {
      // Missing required name field
      category: 'Analgesic',
      price: 15000
    };

    const { req, res } = createMockRequestResponse({
      method: 'POST',
      body: invalidProduct
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(400);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(false);
    expect(responseData.error.code).toBe('VALIDATION_ERROR');
  });

  // Test offline fallback mechanism
  test('GET /api/inventory/products falls back to mock data when database fails', async () => {
    const mockContext = createMockApiContext();
    mockContext.db.query.mockImplementationOnce(() => {
      throw new Error('Database connection error');
    });

    const { req, res } = createMockRequestResponse({
      method: 'GET',
      query: { page: '1', limit: '10' }
    });

    await productsHandler(req, res);

    expect(res.statusCode).toBe(200);
    
    const responseData = res._getJSONData();
    expect(responseData.success).toBe(true);
    expect(responseData.data.isFallback).toBe(true);
    expect(responseData.data.products).toBeDefined();
  });
});
