import apiGateway, { ServiceType } from '../../core/services/api-gateway';
import { InventoryReturn, ReturnFilter, ApiResponse, ReturnStatus } from '../types/return-types';

/**
 * Service for interacting with the inventory-service microservice
 * for return management
 */
export class MicroserviceReturnService {
  private static instance: MicroserviceReturnService;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): MicroserviceReturnService {
    if (!MicroserviceReturnService.instance) {
      MicroserviceReturnService.instance = new MicroserviceReturnService();
    }
    return MicroserviceReturnService.instance;
  }

  /**
   * Get return history with pagination and filters
   */
  public async getReturnHistory(
    page: number = 1,
    limit: number = 10,
    filter?: ReturnFilter
  ): Promise<ApiResponse<InventoryReturn[]>> {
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
        if (filter.returnNumber) queryParams.append('returnNumber', filter.returnNumber);
      }

      // Call API via gateway
      const result = await apiGateway.get<ApiResponse<InventoryReturn[]>>(
        ServiceType.INVENTORY,
        `/api/returns?${queryParams.toString()}`
      );

      return result;
    } catch (error) {
      console.error('Error fetching return history:', error);
      throw error;
    }
  }

  /**
   * Get return by ID
   */
  public async getReturnById(id: string): Promise<InventoryReturn> {
    try {
      const result = await apiGateway.get<InventoryReturn>(
        ServiceType.INVENTORY,
        `/api/returns/${id}`
      );

      return result;
    } catch (error) {
      console.error(`Error fetching return with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Create new return
   */
  public async createReturn(returnData: InventoryReturn): Promise<InventoryReturn> {
    try {
      const result = await apiGateway.post<InventoryReturn>(
        ServiceType.INVENTORY,
        '/api/returns',
        returnData
      );

      return result;
    } catch (error) {
      console.error('Error creating return:', error);
      throw error;
    }
  }

  /**
   * Update return
   */
  public async updateReturn(id: string, returnData: InventoryReturn): Promise<InventoryReturn> {
    try {
      const result = await apiGateway.put<InventoryReturn>(
        ServiceType.INVENTORY,
        `/api/returns/${id}`,
        returnData
      );

      return result;
    } catch (error) {
      console.error(`Error updating return with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Cancel return
   */
  public async cancelReturn(id: string, reason: string): Promise<InventoryReturn> {
    try {
      const result = await apiGateway.patch<InventoryReturn>(
        ServiceType.INVENTORY,
        `/api/returns/${id}/cancel`,
        { reason }
      );

      return result;
    } catch (error) {
      console.error(`Error cancelling return with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get finance credit status for return
   */
  public async getFinanceCreditStatus(id: string): Promise<any> {
    try {
      const result = await apiGateway.get<any>(
        ServiceType.INVENTORY,
        `/api/returns/${id}/finance-status`
      );

      return result;
    } catch (error) {
      console.error(`Error fetching finance status for return ${id}:`, error);
      throw error;
    }
  }

  /**
   * Retry finance integration for return
   */
  public async retryFinanceIntegration(id: string): Promise<any> {
    try {
      const result = await apiGateway.post<any>(
        ServiceType.INVENTORY,
        `/api/returns/${id}/retry-finance`
      );

      return result;
    } catch (error) {
      console.error(`Error retrying finance integration for return ${id}:`, error);
      throw error;
    }
  }
}

export default MicroserviceReturnService.getInstance();
