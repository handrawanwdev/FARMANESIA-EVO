// services/attendance.service.ts
import { AttendanceRepository } from './attendance.repository';
import { IAttendance } from './attendance.interface';

export class AttendanceService {
  private repo = new AttendanceRepository();

  create(data: IAttendance) {
    return this.repo.create(data);
  }

  createAbsent(data: IAttendance) {
    return this.repo.createAbsent(data);
  }

  findAll(page: number, limit: number) {
    return this.repo.findAll(page, limit);
  }

  getById(id: string) {
    return this.repo.getById(id);
  }

  update(id: string, data: Partial<IAttendance>) {
    return this.repo.update(id, data);
  }

  delete(id: string) {
    return this.repo.delete(id);
  }
}
