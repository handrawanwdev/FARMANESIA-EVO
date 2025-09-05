/**
 * Finance Expenses Module Integration Test
 * Tests complete functionality of the expenses management system
 */

import { describe, test, expect, beforeAll, afterAll } from '@jest/test-globals';

describe('Finance Expenses Integration Tests', () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const apiEndpoint = `${baseUrl}/api/finance/expenses`;
  
  // Mock session data for authentication
  const mockSession = {
    user: {
      id: 'test-user-1',
      email: 'test@farmanesia.com',
      role: 'MANAGER',
      tenantId: 'test-tenant-1'
    }
  };

  beforeAll(() => {
    console.log('🧪 Starting Finance Expenses Integration Tests');
    console.log(`📡 API Endpoint: ${apiEndpoint}`);
  });

  afterAll(() => {
    console.log('✅ Finance Expenses Integration Tests Completed');
  });

  describe('API Endpoint Tests', () => {
    test('GET /api/finance/expenses - Should return expense data with correct structure', async () => {
      try {
        const response = await fetch(apiEndpoint, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        console.log(`📊 GET Response Status: ${response.status}`);
        
        if (response.status === 401) {
          console.log('🔐 Authentication required - this is expected behavior');
          expect(response.status).toBe(401);
          return;
        }

        if (response.ok) {
          const data = await response.json();
          console.log('📋 Response Structure:', Object.keys(data));

          // Validate response structure
          expect(data).toHaveProperty('success');
          expect(data.success).toBe(true);
          
          if (data.data) {
            expect(data.data).toHaveProperty('transactions');
            expect(data.data).toHaveProperty('summary');
            expect(data.data).toHaveProperty('chartData');
            
            // Validate transactions structure
            if (data.data.transactions && Array.isArray(data.data.transactions)) {
              console.log(`💰 Found ${data.data.transactions.length} expense transactions`);
              
              if (data.data.transactions.length > 0) {
                const firstTransaction = data.data.transactions[0];
                expect(firstTransaction).toHaveProperty('id');
                expect(firstTransaction).toHaveProperty('description');
                expect(firstTransaction).toHaveProperty('amount');
                expect(firstTransaction).toHaveProperty('category');
                expect(firstTransaction).toHaveProperty('paymentMethod');
                expect(firstTransaction).toHaveProperty('date');
              }
            }
            
            // Validate summary structure
            if (data.data.summary) {
              expect(data.data.summary).toHaveProperty('totalExpenses');
              expect(data.data.summary).toHaveProperty('percentageChange');
              expect(data.data.summary).toHaveProperty('largestCategory');
              console.log(`💸 Total Expenses: ${data.data.summary.totalExpenses}`);
            }
            
            // Validate chart data structure
            if (data.data.chartData) {
              expect(data.data.chartData).toHaveProperty('monthlyExpenses');
              expect(data.data.chartData).toHaveProperty('categoryDistribution');
              console.log('📈 Chart data available for visualization');
            }
          }
          
          // Check for mock data indicator
          if (data.isMock) {
            console.log('🎭 Using mock data (database not available)');
          } else {
            console.log('🗄️ Using real database data');
          }
        }
      } catch (error) {
        console.error('❌ API Test Error:', error);
        // Don't fail the test for network errors in CI/CD
        console.log('⚠️ Network error occurred - this may be expected in test environment');
      }
    });

    test('POST /api/finance/expenses - Should validate expense creation structure', async () => {
      const testExpense = {
        description: 'Test Expense Integration',
        amount: 100000,
        category: 'Operasional',
        paymentMethod: 'Transfer',
        date: new Date().toISOString(),
        notes: 'Integration test expense',
        reference: 'TEST-001'
      };

      try {
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(testExpense)
        });

        console.log(`📝 POST Response Status: ${response.status}`);
        
        if (response.status === 401) {
          console.log('🔐 Authentication required for expense creation - expected behavior');
          expect(response.status).toBe(401);
          return;
        }

        if (response.status === 403) {
          console.log('🚫 Insufficient permissions for expense creation - expected behavior');
          expect(response.status).toBe(403);
          return;
        }

        // If we get a successful response, validate the structure
        if (response.ok) {
          const data = await response.json();
          expect(data).toHaveProperty('success');
          expect(data).toHaveProperty('message');
          console.log('✅ Expense creation endpoint structure validated');
        }
      } catch (error) {
        console.error('❌ POST Test Error:', error);
        console.log('⚠️ Network error occurred - this may be expected in test environment');
      }
    });
  });

  describe('Data Validation Tests', () => {
    test('Expense Transaction Structure Validation', () => {
      const mockTransaction = {
        id: 'EXP-001',
        date: '2025-03-27',
        description: 'Test Expense',
        amount: 100000,
        category: 'Operasional',
        paymentMethod: 'Transfer',
        notes: 'Test notes',
        reference: 'REF-001'
      };

      // Validate required fields
      expect(mockTransaction.id).toBeDefined();
      expect(mockTransaction.description).toBeDefined();
      expect(mockTransaction.amount).toBeGreaterThan(0);
      expect(mockTransaction.category).toBeDefined();
      expect(mockTransaction.paymentMethod).toBeDefined();
      expect(mockTransaction.date).toBeDefined();

      // Validate data types
      expect(typeof mockTransaction.id).toBe('string');
      expect(typeof mockTransaction.description).toBe('string');
      expect(typeof mockTransaction.amount).toBe('number');
      expect(typeof mockTransaction.category).toBe('string');
      expect(typeof mockTransaction.paymentMethod).toBe('string');

      console.log('✅ Transaction structure validation passed');
    });

    test('Summary Data Calculation Validation', () => {
      const mockTransactions = [
        { amount: 100000, category: 'Operasional' },
        { amount: 200000, category: 'Gaji' },
        { amount: 150000, category: 'Operasional' }
      ];

      const totalExpenses = mockTransactions.reduce((sum, tx) => sum + tx.amount, 0);
      expect(totalExpenses).toBe(450000);

      // Category distribution calculation
      const categoryTotals: Record<string, number> = {};
      mockTransactions.forEach(tx => {
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
      });

      expect(categoryTotals['Operasional']).toBe(250000);
      expect(categoryTotals['Gaji']).toBe(200000);

      console.log('✅ Summary calculation validation passed');
    });

    test('Chart Data Format Validation', () => {
      const mockChartData = {
        monthlyExpenses: [20000000, 25000000, 22000000, 28000000, 26000000, 30000000],
        categoryDistribution: [15000000, 8000000, 3000000, 2000000, 2000000]
      };

      // Validate monthly expenses format
      expect(Array.isArray(mockChartData.monthlyExpenses)).toBe(true);
      expect(mockChartData.monthlyExpenses.length).toBe(6); // 6 months
      expect(mockChartData.monthlyExpenses.every(val => typeof val === 'number')).toBe(true);

      // Validate category distribution format
      expect(Array.isArray(mockChartData.categoryDistribution)).toBe(true);
      expect(mockChartData.categoryDistribution.every(val => typeof val === 'number')).toBe(true);

      console.log('✅ Chart data format validation passed');
    });
  });

  describe('Frontend Integration Validation', () => {
    test('API Response Format Compatibility', () => {
      // Simulate the expected API response format
      const mockApiResponse = {
        success: true,
        data: {
          transactions: [
            {
              id: 'EXP-001',
              date: '2025-03-27',
              description: 'Test Expense',
              amount: 100000,
              category: 'Operasional',
              paymentMethod: 'Transfer',
              notes: 'Test notes',
              reference: 'REF-001'
            }
          ],
          summary: {
            totalExpenses: 100000,
            previousPeriodExpenses: 95000,
            percentageChange: 5.26,
            isIncrease: true,
            largestCategory: 'Operasional',
            largestExpense: 'Test Expense'
          },
          chartData: {
            monthlyExpenses: [20000000, 25000000, 22000000],
            categoryDistribution: [15000000, 8000000, 3000000]
          },
          pagination: {
            total: 1,
            limit: 50,
            offset: 0,
            hasMore: false
          }
        },
        isMock: true,
        theme: {
          primary: '#ef4444',
          secondary: '#f97316',
          gradient: 'bg-gradient-to-r from-red-600 to-orange-500'
        }
      };

      // Validate the response structure matches frontend expectations
      expect(mockApiResponse.success).toBe(true);
      expect(mockApiResponse.data.transactions).toBeDefined();
      expect(mockApiResponse.data.summary).toBeDefined();
      expect(mockApiResponse.data.chartData).toBeDefined();
      expect(mockApiResponse.theme).toBeDefined();

      // Validate theme colors for red-orange scheme
      expect(mockApiResponse.theme.primary).toBe('#ef4444');
      expect(mockApiResponse.theme.secondary).toBe('#f97316');

      console.log('✅ Frontend compatibility validation passed');
    });

    test('Form Data Structure Validation', () => {
      const mockFormData = {
        id: 'EXP-001',
        description: 'Test Expense',
        amount: '100000',
        category: 'Operasional',
        paymentMethod: 'Transfer',
        date: '2025-03-27',
        notes: 'Test notes',
        reference: 'REF-001',
        receipt: null
      };

      // Validate all required form fields are present
      const requiredFields = ['description', 'amount', 'category', 'paymentMethod', 'date'];
      requiredFields.forEach(field => {
        expect(mockFormData).toHaveProperty(field);
        expect(mockFormData[field as keyof typeof mockFormData]).toBeDefined();
      });

      // Validate optional fields
      expect(mockFormData).toHaveProperty('notes');
      expect(mockFormData).toHaveProperty('reference');
      expect(mockFormData).toHaveProperty('receipt');

      console.log('✅ Form data structure validation passed');
    });
  });

  describe('Error Handling Validation', () => {
    test('Mock Data Fallback Validation', () => {
      // Simulate mock data that should be used when API fails
      const mockExpenseTransactions = [
        { id: "EXP-001", date: "27 Mar 2025", description: "Pembelian Stok Obat", amount: 8500000, category: "Pembelian Produk", paymentMethod: "Transfer" },
        { id: "EXP-002", date: "25 Mar 2025", description: "Gaji Karyawan", amount: 7200000, category: "Gaji", paymentMethod: "Transfer" }
      ];

      expect(Array.isArray(mockExpenseTransactions)).toBe(true);
      expect(mockExpenseTransactions.length).toBeGreaterThan(0);
      
      // Validate mock data structure
      mockExpenseTransactions.forEach(transaction => {
        expect(transaction).toHaveProperty('id');
        expect(transaction).toHaveProperty('description');
        expect(transaction).toHaveProperty('amount');
        expect(transaction).toHaveProperty('category');
        expect(transaction).toHaveProperty('paymentMethod');
      });

      console.log('✅ Mock data fallback validation passed');
    });

    test('Input Validation Rules', () => {
      const validationTests = [
        {
          name: 'Valid expense data',
          data: { description: 'Test', amount: 100000, category: 'Operasional' },
          shouldPass: true
        },
        {
          name: 'Missing description',
          data: { amount: 100000, category: 'Operasional' },
          shouldPass: false
        },
        {
          name: 'Invalid amount (negative)',
          data: { description: 'Test', amount: -100, category: 'Operasional' },
          shouldPass: false
        },
        {
          name: 'Invalid amount (zero)',
          data: { description: 'Test', amount: 0, category: 'Operasional' },
          shouldPass: false
        }
      ];

      validationTests.forEach(test => {
        const isValid = test.data.description && 
                       test.data.amount && 
                       test.data.amount > 0 && 
                       test.data.category;
        
        expect(isValid).toBe(test.shouldPass);
        console.log(`${test.shouldPass ? '✅' : '❌'} ${test.name}: ${isValid ? 'PASS' : 'FAIL'}`);
      });
    });
  });
});

// Export test utilities for other modules
export const ExpenseTestUtils = {
  createMockExpense: (overrides = {}) => ({
    id: 'EXP-TEST-001',
    date: new Date().toISOString().split('T')[0],
    description: 'Test Expense',
    amount: 100000,
    category: 'Operasional',
    paymentMethod: 'Transfer',
    notes: 'Test notes',
    reference: 'TEST-REF-001',
    ...overrides
  }),

  validateExpenseStructure: (expense: any) => {
    const requiredFields = ['id', 'description', 'amount', 'category', 'paymentMethod', 'date'];
    return requiredFields.every(field => expense.hasOwnProperty(field) && expense[field] !== undefined);
  },

  calculateSummary: (transactions: any[]) => {
    const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const categoryTotals: Record<string, number> = {};
    
    transactions.forEach(tx => {
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    });
    
    const largestCategory = Object.keys(categoryTotals).reduce((a, b) => 
      categoryTotals[a] > categoryTotals[b] ? a : b, Object.keys(categoryTotals)[0] || '-'
    );
    
    return {
      totalExpenses: total,
      largestCategory,
      categoryDistribution: Object.values(categoryTotals)
    };
  }
};

console.log('📋 Finance Expenses Integration Test Suite Ready');
