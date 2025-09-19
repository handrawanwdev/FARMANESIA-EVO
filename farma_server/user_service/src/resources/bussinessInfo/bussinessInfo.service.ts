import { BusinessInfo } from "./bussinessInfo.interface";
import { BusinessInfoRepository } from "./bussinessInfo.repository";

export class BusinessInfoService {
  private repo = new BusinessInfoRepository();

  create(data: BusinessInfo) {
    return this.repo.create(data);
  }

  findAll(page: number, limit: number) {
    return this.repo.findAll(page, limit);
  }

  findById(id: string) {
    return this.repo.findById(id);
  }

  update(id: string, data: Partial<BusinessInfo>) {
    return this.repo.update(id, data);
  }

  delete(id: string) {
    return this.repo.delete(id);
  }
}
