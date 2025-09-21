import { IScheduleSwapRequest } from "./scheduleSwap.interface";
import knex from "../../database/knex";
import { UUID } from "node:crypto";

export class ScheduleSwapRepository {
  private knex = knex;
  constructor() {}

  async create(data: IScheduleSwapRequest) {
    const trx = await this.knex.transaction();
    try {
      let checkTargetSchedule = await trx("schedule_participants")
      .where("schedule_id", data.target_schedule_id)
      .andWhere("employee_id", data.target_employee_id)
      .first();
      if (!checkTargetSchedule) {
        throw new Error(
          "Target employee is not assigned to the target schedule, cannot proceed with swap request"
        );
      }
      let checkRequester = await trx("employees")
      .where("id", data.requester_id)
      .first();
      if (!checkRequester) {
        throw new Error("Requester employee not found");
      }
      let checkTargetEmployee = await trx("employees")
      .where("id", data.target_employee_id)
      .first();
      if (!checkTargetEmployee) {
        throw new Error("Target employee not found");
      }
      const [newRequest] = await trx(
        "schedule_swap_requests"
      )
      .insert({ 
        requester_id: data.requester_id,
        target_employee_id: data.target_employee_id,
        requester_schedule_id: data.requester_schedule_id,
        target_schedule_id: data.target_schedule_id,
        reason: data.reason,
        status: "pending"
      })
      .returning("*");
      await trx.commit();
      return newRequest;
    } catch (error: any) {
      await trx.rollback();
      if(error.code === '23503') {
        throw new Error("Foreign key constraint violation: " + error.detail);
      }
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: any[]; total: number; page: number; limit: number; }> {
    const offset = (page - 1) * limit;
    
    let query = this.knex.select([
      "ssr.id as swap_id",
      "r.id as requester_id",
      "r.full_name as requester_name",
      "r.role as requester_role",
      "s1.title as requester_shift_title",
      "s1.description as requester_shift_desc",
      "s1.location as requester_location",
      "s1.all_day as requester_all_day",
      "t.id as target_id",
      "t.full_name as target_name",
      "t.role as target_role",
      "s2.title as target_shift_title",
      "s2.description as target_shift_desc",
      "s2.location as target_location",
      "s2.all_day as target_all_day",
      "ssr.reason",
      "ssr.status",
      "ssr.created_at as request_created_at",
      "ssr.updated_at as request_updated_at"
    ]).from("schedule_swap_requests as ssr")
    .leftJoin("employees as r", "ssr.requester_id", "r.id")
    .leftJoin("employees as t", "ssr.target_employee_id", "t.id")
    .leftJoin("schedules as s1", "ssr.requester_schedule_id", "s1.id")
    .leftJoin("schedules as s2", "ssr.target_schedule_id", "s2.id")
    .orderBy("ssr.created_at", "desc");

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async findById(id: string) {
    return this.knex<IScheduleSwapRequest>("schedule_swap_requests")
      .where({ id })
      .first();
  }

  async update(id: string, data: Partial<IScheduleSwapRequest>) {
    return this.knex<IScheduleSwapRequest>("schedule_swap_requests")
      .where({ id })
      .update({ ...data, updated_at: this.knex.fn.now() })
      .returning("*");
  }

  async approve(id: string) {
    await this.knex<IScheduleSwapRequest>("schedule_swap_requests")
      .where({ id, status: "pending" })
      .update({ status: "approved", updated_at: this.knex.fn.now() })
      .returning("*");
    return this.findById(id);
  }

  async reject(id: string) {
    await this.knex<IScheduleSwapRequest>("schedule_swap_requests")
      .where({ id, status: "pending" })
      .update({ status: "rejected", updated_at: this.knex.fn.now() })
      .returning("*");
    return this.findById(id);
  }

  async delete(id: string) {
    return this.knex<IScheduleSwapRequest>("schedule_swap_requests")
      .where({ id })
      .del();
  }
}
