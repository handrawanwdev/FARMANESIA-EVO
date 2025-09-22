// repositories/attendance.repository.ts
import knex from "../../database/knex";
import { IAttendance } from "./attendance.interface";

export class AttendanceRepository {
  private knex = knex;

  private timeToTimestamp(time: string) {
    const parts = time.split(':').map(Number);
    const hours = parts[0] || 0;
    const minutes = parts[1] || 0;
    const seconds = parts[2] || 0;
    return new Date(1970, 0, 1, hours, minutes, seconds).getTime();
  }
  
  async create(data: IAttendance): Promise<IAttendance> {
    let checkEmployee = await this.knex("employees")
    .where({ id: data.employee_id })
    .first();
    if (!checkEmployee) throw new Error("Employee not found"); 
    let existsAttendance = await this.knex("attendance")
      .where({ employee_id: data.employee_id, date: data.date })
      .first();
    if (existsAttendance) throw new Error("Attendance for this employee on this date already exists");
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const schedule = await this.knex("schedule_times as st")
      .join("schedule_participants as sp", "sp.schedule_id", "st.schedule_id")
      .select("st.schedule_id", "st.start_time")
      .where("sp.employee_id", data.employee_id)
      .andWhere("st.start_date", "<=", today)
      .andWhere((builder) =>
        builder.whereNull("st.end_date").orWhere("st.end_date", ">=", today)
      )
      .first();

    if (!schedule) throw new Error("No schedule found for today");
    
    const checkInTs = this.timeToTimestamp(data.time);
    const startTimeTs = this.timeToTimestamp(schedule.start_time);
    const isLateOver30Min = (checkInTs - startTimeTs) > 30 * 60 * 1000;
    const [record] = await this.knex("attendance")
      .insert({
        employee_id: data.employee_id,
        date: data.date,
        time: data.time,
        status: isLateOver30Min ? "late" : "present",
      })
      .returning("*");

    return { ...record, is_late_over_30min: isLateOver30Min };
  }

  async createAbsent(data: IAttendance): Promise<IAttendance> {
    let checkEmployee = await this.knex("employees")
      .where({ id: data.employee_id })
      .first();
    if (!checkEmployee) throw new Error("Employee not found"); 
    const [record] = await this.knex("attendance")
      .insert({
        employee_id: data.employee_id,
        date: data.date,
        status: "absent",
        reason: data.reason,
      })
      .returning("*");

    return record;
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: IAttendance[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = this.knex<IAttendance>('attendance').select('*');

    const queryCount = this.knex
      .count("* as total")
      .from(this.knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }


  async getById(id: string): Promise<IAttendance | undefined> {
    return await this.knex("attendance").where({ id }).first();
  }

  async update(id: string, data: Partial<IAttendance>): Promise<IAttendance> {
    const [record] = await this.knex("attendance")
      .where({ id })
      .update({
        ...data,
      })
      .returning("*");
    return record;
  }

  async delete(id: string): Promise<number> {
    return await this.knex("attendance").where({ id }).del();
  }
}
