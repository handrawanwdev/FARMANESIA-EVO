/**
 * Services Integration Tests
 * 
 * Tests demonstrating how standardized services interact with each other
 * in real-world application scenarios.
 */

import { InventoryService } from '../../services/inventory-service';
import { FinanceService } from '../../services/finance-service';
import { ClinicService } from '../../services/clinic-service';
import { ApiService } from '../../services/api-service';
import { enhancedCache } from '../../services/enhanced-cache-service';

// Mock dependencies
jest.mock('../../services/api-service');
jest.mock('../../services/enhanced-cache-service');
jest.mock('../../services/circuit-breaker');

describe('Service Integration', () => {
  let inventoryService: InventoryService;
  let financeService: FinanceService;
  let clinicService: ClinicService;
  let mockApiService: jest.Mocked<ApiService>;
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock instances
    mockApiService = ApiService.getInstance() as jest.Mocked<ApiService>;
    
    // Create service instances
    inventoryService = InventoryService.getInstance();
    financeService = FinanceService.getInstance();
    clinicService = ClinicService.getInstance();
    
    // Performance mock
    jest.spyOn(global, 'performance').mockImplementation(() => ({
      now: jest.fn().mockReturnValue(100),
      mark: jest.fn(),
      measure: jest.fn(),
      getEntries: jest.fn(),
      getEntriesByName: jest.fn(),
      getEntriesByType: jest.fn(),
      clearMarks: jest.fn(),
      clearMeasures: jest.fn(),
      toJSON: jest.fn()
    } as unknown as Performance));
  });
  
  describe('Clinic Prescription to Inventory to Finance Flow', () => {
    it('should handle a complete patient visit workflow', async () => {
      // 1. Create patient appointment
      const appointmentData = {
        patientId: 'pt-123',
        doctorId: 'dr-456',
        datetime: '2025-08-26T09:00:00',
        duration: 30,
        status: 'scheduled',
        reason: 'Regular checkup'
      };
      
      const mockAppointment = {
        ...appointmentData,
        id: 'apt-789',
        createdAt: '2025-08-25T07:30:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockAppointment);
      
      const appointmentResult = await clinicService.createAppointment(appointmentData);
      expect(appointmentResult.success).toBeTruthy();
      expect(appointmentResult.data.id).toBe('apt-789');
      
      // 2. Update appointment status to completed
      const mockCompletedAppointment = {
        ...mockAppointment,
        status: 'completed',
        notes: 'Patient seen, medications prescribed',
        updatedAt: '2025-08-26T09:45:00Z'
      };
      
      mockApiService.patch.mockResolvedValueOnce(mockCompletedAppointment);
      
      const updateResult = await clinicService.updateAppointmentStatus(
        'apt-789',
        'completed',
        'Patient seen, medications prescribed'
      );
      expect(updateResult.success).toBeTruthy();
      
      // 3. Create medical record with prescription
      const medicalRecordData = {
        patientId: 'pt-123',
        doctorId: 'dr-456',
        visitDate: '2025-08-26',
        chiefComplaint: 'Fever, cough',
        diagnosis: 'Upper respiratory infection',
        treatment: 'Antibiotics, rest',
        notes: 'Follow up in 7 days if symptoms persist',
        followupNeeded: true,
        followupDate: '2025-09-02',
        prescriptions: [
          { medicationId: 'med-001', name: 'Amoxicillin', dosage: '500mg', frequency: '3x daily', duration: '7 days', quantity: 21 },
          { medicationId: 'med-002', name: 'Paracetamol', dosage: '500mg', frequency: 'as needed', duration: '5 days', quantity: 10 }
        ]
      };
      
      const mockMedicalRecord = {
        ...medicalRecordData,
        id: 'rec-456',
        createdAt: '2025-08-26T09:50:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockMedicalRecord);
      
      const recordResult = await clinicService.createMedicalRecord(medicalRecordData);
      expect(recordResult.success).toBeTruthy();
      
      // 4. Check inventory for prescribed medications
      const mockInventoryResponse = {
        products: [
          { 
            id: 'med-001', 
            name: 'Amoxicillin', 
            category: 'antibiotics',
            price: 15.50,
            stockQuantity: 150,
            unit: 'capsule'
          },
          {
            id: 'med-002', 
            name: 'Paracetamol', 
            category: 'analgesics',
            price: 5.25,
            stockQuantity: 200,
            unit: 'tablet'
          }
        ],
        pagination: { page: 1, pageSize: 25, total: 2, totalPages: 1 }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockInventoryResponse);
      
      const inventoryResult = await inventoryService.getProducts({
        search: 'Amoxicillin Paracetamol',
        category: 'medications'
      });
      expect(inventoryResult.success).toBeTruthy();
      expect(inventoryResult.data.products).toHaveLength(2);
      
      // 5. Create stock movements for dispensed medications
      const stockMovement1 = {
        productId: 'med-001',
        quantity: 21,
        type: 'out',
        reason: 'Prescription',
        notes: 'Prescribed to patient PT-123',
        date: '2025-08-26'
      };
      
      const mockMovement1 = {
        ...stockMovement1,
        id: 'mov-123',
        createdAt: '2025-08-26T10:00:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockMovement1);
      
      const movement1Result = await inventoryService.createStockMovement(stockMovement1);
      expect(movement1Result.success).toBeTruthy();
      
      const stockMovement2 = {
        productId: 'med-002',
        quantity: 10,
        type: 'out',
        reason: 'Prescription',
        notes: 'Prescribed to patient PT-123',
        date: '2025-08-26'
      };
      
      const mockMovement2 = {
        ...stockMovement2,
        id: 'mov-124',
        createdAt: '2025-08-26T10:00:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockMovement2);
      
      const movement2Result = await inventoryService.createStockMovement(stockMovement2);
      expect(movement2Result.success).toBeTruthy();
      
      // 6. Create financial transaction for prescription payment
      const transactionData = {
        type: 'income',
        amount: 435.50, // (21 * 15.50) + (10 * 5.25)
        description: 'Prescription payment for patient PT-123',
        category: 'Prescription Sales',
        date: '2025-08-26',
        status: 'completed',
        paymentMethod: 'cash',
        referenceNumber: 'RX-PT123-20250826'
      };
      
      const mockTransaction = {
        ...transactionData,
        id: 'tx-789',
        createdBy: 'user1',
        createdAt: '2025-08-26T10:05:00Z',
        updatedAt: '2025-08-26T10:05:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockTransaction);
      
      const transactionResult = await financeService.createTransaction(transactionData);
      expect(transactionResult.success).toBeTruthy();
      expect(transactionResult.data.id).toBe('tx-789');
      
      // 7. Update the finance summary to reflect new transaction
      const mockSummaryResponse = {
        totalIncome: 15000 + 435.50,
        totalExpense: 8500,
        netProfit: 6500 + 435.50,
        // Other summary data...
      };
      
      mockApiService.get.mockResolvedValueOnce(mockSummaryResponse);
      
      const summaryResult = await financeService.getSummary();
      expect(summaryResult.success).toBeTruthy();
      expect(summaryResult.data.totalIncome).toBeCloseTo(15435.50);
    });
  });
  
  describe('Inventory Stock Alert to Purchase Flow', () => {
    it('should handle inventory restock workflow', async () => {
      // 1. Check for low stock items
      const mockLowStockResponse = [
        { id: 'med-003', name: 'Insulin', category: 'medications', price: 45.00, stockQuantity: 3, threshold: 10 },
        { id: 'med-004', name: 'Antibacterial Ointment', category: 'medications', price: 12.50, stockQuantity: 2, threshold: 5 }
      ];
      
      mockApiService.get.mockResolvedValueOnce(mockLowStockResponse);
      
      const lowStockResult = await inventoryService.getLowStockProducts();
      expect(lowStockResult.success).toBeTruthy();
      expect(lowStockResult.data).toHaveLength(2);
      
      // 2. Create purchase order transaction
      const transactionData = {
        type: 'expense',
        amount: 495.00, // (10 * 45.00) + (5 * 12.50)
        description: 'Restock purchase for low inventory items',
        category: 'Inventory Purchases',
        date: '2025-08-26',
        status: 'completed',
        paymentMethod: 'bank_transfer',
        referenceNumber: 'PO-20250826-001'
      };
      
      const mockTransaction = {
        ...transactionData,
        id: 'tx-790',
        createdBy: 'user1',
        createdAt: '2025-08-26T11:15:00Z',
        updatedAt: '2025-08-26T11:15:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockTransaction);
      
      const transactionResult = await financeService.createTransaction(transactionData);
      expect(transactionResult.success).toBeTruthy();
      
      // 3. Record stock movements for restocked items
      const stockMovement1 = {
        productId: 'med-003',
        quantity: 10,
        type: 'in',
        reason: 'Purchase',
        notes: 'Restock from supplier',
        date: '2025-08-26'
      };
      
      const mockMovement1 = {
        ...stockMovement1,
        id: 'mov-125',
        createdAt: '2025-08-26T11:30:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockMovement1);
      
      const movement1Result = await inventoryService.createStockMovement(stockMovement1);
      expect(movement1Result.success).toBeTruthy();
      
      const stockMovement2 = {
        productId: 'med-004',
        quantity: 5,
        type: 'in',
        reason: 'Purchase',
        notes: 'Restock from supplier',
        date: '2025-08-26'
      };
      
      const mockMovement2 = {
        ...stockMovement2,
        id: 'mov-126',
        createdAt: '2025-08-26T11:30:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockMovement2);
      
      const movement2Result = await inventoryService.createStockMovement(stockMovement2);
      expect(movement2Result.success).toBeTruthy();
      
      // 4. Update inventory products with new stock quantities
      const updateInsulin = {
        stockQuantity: 13 // 3 + 10
      };
      
      const mockInsulinUpdate = {
        id: 'med-003',
        name: 'Insulin',
        category: 'medications',
        price: 45.00,
        stockQuantity: 13,
        updatedAt: '2025-08-26T11:35:00Z'
      };
      
      mockApiService.put.mockResolvedValueOnce(mockInsulinUpdate);
      
      const insulinResult = await inventoryService.updateProduct('med-003', updateInsulin);
      expect(insulinResult.success).toBeTruthy();
      expect(insulinResult.data.stockQuantity).toBe(13);
      
      const updateOintment = {
        stockQuantity: 7 // 2 + 5
      };
      
      const mockOintmentUpdate = {
        id: 'med-004',
        name: 'Antibacterial Ointment',
        category: 'medications',
        price: 12.50,
        stockQuantity: 7,
        updatedAt: '2025-08-26T11:35:00Z'
      };
      
      mockApiService.put.mockResolvedValueOnce(mockOintmentUpdate);
      
      const ointmentResult = await inventoryService.updateProduct('med-004', updateOintment);
      expect(ointmentResult.success).toBeTruthy();
      expect(ointmentResult.data.stockQuantity).toBe(7);
    });
  });
  
  describe('Cross-module cache invalidation', () => {
    it('should invalidate related caches across modules', async () => {
      // Mock a successful inventory update
      const mockResponse = { id: 'med-001', stockQuantity: 130, name: 'Amoxicillin' };
      mockApiService.put.mockResolvedValueOnce(mockResponse);
      
      // Update inventory
      await inventoryService.updateProduct('med-001', { stockQuantity: 130 });
      
      // Verify that inventory cache was cleared
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('inventory:products/med-001');
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('inventory:products');
      
      // Mock finance transaction creation
      const mockTransaction = { 
        id: 'tx-001', 
        type: 'income',
        amount: 100, 
        description: 'Sale of medication'
      };
      mockApiService.post.mockResolvedValueOnce(mockTransaction);
      
      // Create finance transaction
      await financeService.createTransaction({
        type: 'income',
        amount: 100,
        description: 'Sale of medication',
        category: 'Pharmacy',
        date: '2025-08-26'
      });
      
      // Verify finance cache was cleared
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('finance:transactions');
      
      // Verify that total clearNamespace calls match expected
      const clearNamespaceCalls = (enhancedCache.clearNamespace as jest.Mock).mock.calls;
      expect(clearNamespaceCalls.length).toBeGreaterThanOrEqual(3);
    });
  });
  
  describe('Error handling and circuit breakers', () => {
    it('should handle errors across modules consistently', async () => {
      // Mock an API error
      const mockError = {
        response: {
          status: 500,
          data: {
            message: 'Internal server error',
            code: 'SERVER_ERROR'
          }
        }
      };
      
      // Test inventory service error handling
      mockApiService.get.mockRejectedValueOnce(mockError);
      const inventoryResult = await inventoryService.getProducts();
      expect(inventoryResult.success).toBeFalsy();
      expect(inventoryResult.error?.code).toBe('SERVER_ERROR');
      
      // Test finance service error handling with same error
      mockApiService.get.mockRejectedValueOnce(mockError);
      const financeResult = await financeService.getSummary();
      expect(financeResult.success).toBeFalsy();
      expect(financeResult.error?.code).toBe('SERVER_ERROR');
      
      // Test clinic service error handling with same error
      mockApiService.get.mockRejectedValueOnce(mockError);
      const clinicResult = await clinicService.getPatients();
      expect(clinicResult.success).toBeFalsy();
      expect(clinicResult.error?.code).toBe('SERVER_ERROR');
      
      // Verify all services have the same error format
      expect(inventoryResult.error?.message).toBe(financeResult.error?.message);
      expect(financeResult.error?.message).toBe(clinicResult.error?.message);
    });
  });
});
