
import { ShiftChangeRepository } from './shiftChange.repository';
import { ShiftChange } from './shiftChange.interface';

export class ShiftChangeService {
  private repo = new ShiftChangeRepository();

  constructor() {}

  // Define service methods here
  async createShiftChange(data: Partial<ShiftChange>): Promise<ShiftChange> {
    return this.repo.create(data);
  }

  async getShiftChangeById(id: string): Promise<ShiftChange | null> {
    return this.repo.findById(id);
  }

  async updateShiftChange(id: string, data: Partial<ShiftChange>): Promise<ShiftChange | null> {
    return this.repo.update(id, data);
  }

  async deleteShiftChange(id: string): Promise<void> {
    return this.repo.delete(id);
  }

  async listShiftChanges(): Promise<ShiftChange[]> {
    return this.repo.findAll();
  }

  async getActiveShift(tenantId: string): Promise<ShiftChange | null> {
    return this.repo.findActiveShift(tenantId);
  }
}
