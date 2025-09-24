// service.ts
import { IVoucher } from "./voucher.interface";
import { VoucherRepository } from "./voucher.repository";

export class VoucherService {
  private repository = new VoucherRepository();
  
  async createVoucher(data: IVoucher) {
    return this.repository.create(data);
  }

  async getAllVouchers(page?: number, limit?: number) {
    return this.repository.findAll(page, limit);
  }

  async getVoucherById(id: string) {
    return this.repository.findById(id);
  }

  async updateVoucher(id: string, data: Partial<IVoucher>) {
    return this.repository.update(id, data);
  }

  async deleteVoucher(id: string) {
    return this.repository.delete(id);
  }
}
