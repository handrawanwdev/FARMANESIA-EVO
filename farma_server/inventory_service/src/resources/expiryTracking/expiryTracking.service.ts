import { ExpiryTrackingRepository } from "./expiryTracking.repository";
import { ExpiryTracking } from "./expiryTracking.interface";

export class ExpiryTrackingService {
  private repo = new ExpiryTrackingRepository();

  constructor() {}

  // Define service methods here

  async getSummaryExpiryTracking(tenantId: string): Promise<ExpiryTracking[]> {
    return this.repo.getSummaryExpiryTracking(tenantId);
  }

  async getAllExpiryTrackings(
    page: number,
    limit: number,
    queryParams: any
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    return this.repo.getAllExpiryTrackings(page, limit, queryParams);
  }
}
