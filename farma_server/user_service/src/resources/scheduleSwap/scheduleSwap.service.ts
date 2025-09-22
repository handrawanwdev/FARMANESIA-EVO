import { ScheduleSwapRepository } from "./scheduleSwap.repository";
import { IScheduleSwapRequest } from "./scheduleSwap.interface";

export class ScheduleSwapService {
  private repo = new ScheduleSwapRepository();

  async createSwap(data: IScheduleSwapRequest) {
    return this.repo.create(data);
  }

  async getAllSwaps() {
    return this.repo.findAll();
  }

  async getSwapById(id: string) {
    return this.repo.findById(id);
  }

  async updateSwap(id: string, data: Partial<IScheduleSwapRequest>) {
    return this.repo.update(id, data);
  }

  async deleteSwap(id: string) {
    return this.repo.delete(id);
  }

  async approveSwap(id: string) {
    return this.repo.approve(id);
  }

  async rejectSwap(id: string) {
    return this.repo.reject(id);
  }
}
