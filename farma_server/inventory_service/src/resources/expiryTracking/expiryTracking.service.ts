
import { ExpiryTrackingRepository } from './expiryTracking.repository';
import { ExpiryTracking } from './expiryTracking.interface';

export class ExpiryTrackingService {
  private repo = new ExpiryTrackingRepository();

  constructor() {}

  // Define service methods here

  async getSummaryExpiryTracking(tenantId: string): Promise<ExpiryTracking[]> {
    return this.repo.getSummaryExpiryTracking(tenantId);
  }

  async getAllExpiryTrackings(queryParams: any): Promise<ExpiryTracking[]> {
    return this.repo.getAllExpiryTrackings(queryParams);
  }
}
