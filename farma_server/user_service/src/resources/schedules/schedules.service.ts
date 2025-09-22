// schedules.service.ts
import { ScheduleRepository } from "./schedules.repository";
import { Schedule } from "./schedules.interface";

export class ScheduleService {
  private repo = new ScheduleRepository();

  async create(payload: any) {
    const trx = await this.repo.knex.transaction();
    try {
      // 1. insert schedule
      const scheduleData: Schedule = {
        title: payload.title,
        description: payload.description,
        location: payload.location,
        all_day: payload.all_day,
        color: payload.color,
        notes: payload.notes,
        schedule_type: payload.schedule_type,
        tenant_id: payload.tenant_id,
      };
  
      const schedule = await this.repo.createTrx(scheduleData, trx);
  
      // 2. insert times
      if (payload.times?.length) {
        const times = payload.times.map((t: any) => ({
          schedule_id: schedule.id,
          start_date: t.start_date,
          end_date: t.end_date,
          start_time: t.start_time,
          end_time: t.end_time,
          repeat_days: t.repeat_days,
        }));
        await this.repo.addTimesTrx(times, trx);
      }
  
      // 3. insert participants
      if (payload.participants?.length) {
        const participants = payload.participants.map((p: any) => ({
          schedule_id: schedule.id,
          employee_id: p.employee_id,
        }));
        await this.repo.addParticipantTrx(participants, trx);
      }
      await trx.commit();
      return this.repo.findById((schedule.id as string));
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async getAll(page?: number, limit?: number, filters?: any) {
    return this.repo.findAll(page, limit, filters);
  }

  async getById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, data: any) {
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }

  async getCalendarEvents(employeeId?: string, startDate?: Date, endDate?: Date, tenantId?: string) {
    return this.repo.getCalendarEvents(employeeId, startDate, endDate, tenantId);
  }

  async findByEmployeeId(employeeId: string) {
    return this.repo.findByEmployeeId(employeeId);
  }

}
