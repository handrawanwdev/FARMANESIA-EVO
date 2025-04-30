import apiGateway, { ServiceType } from '../../core/services/api-gateway';
import { 
  GoodsReceipt, 
  ReceiptStatus, 
  PurchaseOrder, 
  ApiResponse 
} from '../types/receipt-types';

/**
 * Service for interacting with the inventory-service microservice
 * for receipt management
 */
export class MicroserviceReceiptService {
  private static instance: MicroserviceReceiptService;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): MicroserviceReceiptService {
    if (!MicroserviceReceiptService.instance) {
      MicroserviceReceiptService.instance = new MicroserviceReceiptService();
    }
    return MicroserviceReceiptService.instance;
  }

  /**
   * Get receipt history with pagination and filters
   */
  public async getReceiptHistory(
    page: number = 1,
    limit: number = 10,
    filter?: any
  ): Promise<ApiResponse<GoodsReceipt[]>> {
    try {
      // Build query params
      const queryParams = new URLSearchParams();
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());

      // Add filter params if provided
      if (filter) {
        if (filter.status) queryParams.append('status', filter.status);
        if (filter.supplierId) queryParams.append('supplierId', filter.supplierId.toString());
        if (filter.dateFrom) queryParams.append('dateFrom', filter.dateFrom);
        if (filter.dateTo) queryParams.append('dateTo', filter.dateTo);
        if (filter.receiptNumber) queryParams.append('receiptNumber', filter.receiptNumber);
        if (filter.poNumber) queryParams.append('poNumber', filter.poNumber);
      }

      // Call API via gateway
      const result = await apiGateway.get<ApiResponse<GoodsReceipt[]>>(
        ServiceType.INVENTORY,
        `/api/receipts?${queryParams.toString()}`
      );

      return result;
    } catch (error) {
      console.error('Error fetching receipt history:', error);
      throw error;
    }
  }

  /**
   * Get receipt by ID
   */
  public async getReceiptById(id: string): Promise<GoodsReceipt> {
    try {
      const result = await apiGateway.get<GoodsReceipt>(
        ServiceType.INVENTORY,
        `/api/receipts/${id}`
      );

      return result;
    } catch (error) {
      console.error(`Error fetching receipt with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Create new receipt
   */
  public async createReceipt(receiptData: GoodsReceipt): Promise<GoodsReceipt> {
    try {
      const result = await apiGateway.post<GoodsReceipt>(
        ServiceType.INVENTORY,
        '/api/receipts',
        receiptData
      );

      return result;
    } catch (error) {
      console.error('Error creating receipt:', error);
      throw error;
    }
  }

  /**
   * Update receipt
   */
  public async updateReceipt(id: string, receiptData: GoodsReceipt): Promise<GoodsReceipt> {
    try {
      const result = await apiGateway.put<GoodsReceipt>(
        ServiceType.INVENTORY,
        `/api/receipts/${id}`,
        receiptData
      );

      return result;
    } catch (error) {
      console.error(`Error updating receipt with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Cancel receipt
   */
  public async cancelReceipt(id: string, reason: string): Promise<GoodsReceipt> {
    try {
      const result = await apiGateway.patch<GoodsReceipt>(
        ServiceType.INVENTORY,
        `/api/receipts/${id}/cancel`,
        { reason }
      );

      return result;
    } catch (error) {
      console.error(`Error cancelling receipt with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get purchase orders that can be received
   */
  public async getPurchaseOrders(
    page: number = 1,
    limit: number = 10,
    filter?: any
  ): Promise<ApiResponse<PurchaseOrder[]>> {
    try {
      // Build query params
      const queryParams = new URLSearchParams();
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());
      queryParams.append('status', 'approved'); // Only get approved POs

      // Add filter params if provided
      if (filter) {
        if (filter.supplierId) queryParams.append('supplierId', filter.supplierId.toString());
        if (filter.dateFrom) queryParams.append('dateFrom', filter.dateFrom);
        if (filter.dateTo) queryParams.append('dateTo', filter.dateTo);
        if (filter.poNumber) queryParams.append('poNumber', filter.poNumber);
      }

      // Call API via gateway - this goes to the purchasing service
      const result = await apiGateway.get<ApiResponse<PurchaseOrder[]>>(
        ServiceType.PURCHASING,
        `/api/purchase-orders?${queryParams.toString()}`
      );

      return result;
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      throw error;
    }
  }

  /**
   * Get purchase order by ID
   */
  public async getPurchaseOrderById(id: string): Promise<PurchaseOrder> {
    try {
      // Call API via gateway - this goes to the purchasing service
      const result = await apiGateway.get<PurchaseOrder>(
        ServiceType.PURCHASING,
        `/api/purchase-orders/${id}`
      );

      return result;
    } catch (error) {
      console.error(`Error fetching purchase order with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Update purchase order status after receipt
   */
  public async updatePurchaseOrderStatus(id: string, status: string): Promise<any> {
    try {
      // This should be handled automatically by the backend via event messaging
      // But we provide this method for manual triggering if needed
      const result = await apiGateway.patch<any>(
        ServiceType.PURCHASING,
        `/api/purchase-orders/${id}/status`,
        { status }
      );

      return result;
    } catch (error) {
      console.error(`Error updating purchase order status for ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get finance status for receipt
   */
  public async getFinanceStatus(id: string): Promise<any> {
    try {
      const result = await apiGateway.get<any>(
        ServiceType.INVENTORY,
        `/api/receipts/${id}/finance-status`
      );

      return result;
    } catch (error) {
      console.error(`Error fetching finance status for receipt ${id}:`, error);
      throw error;
    }
  }

  /**
   * Retry finance integration for receipt
   */
  public async retryFinanceIntegration(id: string): Promise<any> {
    try {
      const result = await apiGateway.post<any>(
        ServiceType.INVENTORY,
        `/api/receipts/${id}/retry-finance`
      );

      return result;
    } catch (error) {
      console.error(`Error retrying finance integration for receipt ${id}:`, error);
      throw error;
    }
  }
}

export default MicroserviceReceiptService.getInstance();
