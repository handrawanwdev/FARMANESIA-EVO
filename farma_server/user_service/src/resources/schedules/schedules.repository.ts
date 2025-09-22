// schedules.repository.ts
import { Knex } from "knex";
import knex from "../../database/knex";
import {
  Schedule,
  ScheduleTime,
  ScheduleParticipant,
} from "./schedules.interface";

export class ScheduleRepository {
  public knex: Knex = knex;

  async create(schedule: Schedule): Promise<Schedule> {
    const [result] = await knex("schedules").insert(schedule).returning("*");
    return result;
  }

  async createTrx(
    schedule: Schedule,
    trx: Knex.Transaction
  ): Promise<Schedule> {
    const [result] = await trx("schedules").insert(schedule).returning("*");
    return result;
  }

  async addTimes(times: ScheduleTime[]): Promise<ScheduleTime[]> {
    const result = await knex("schedule_times").insert(times).returning("*");
    return result;
  }

  async addTimesTrx(
    times: ScheduleTime[],
    trx: Knex.Transaction
  ): Promise<ScheduleTime[]> {
    const result = await trx("schedule_times").insert(times).returning("*");
    return result;
  }

  async addParticipants(
    participants: ScheduleParticipant[]
  ): Promise<ScheduleParticipant[]> {
    const result = await knex("schedule_participants")
      .insert(participants)
      .returning("*");
    return result;
  }

  async addParticipantTrx(
    participants: ScheduleParticipant[],
    trx: Knex.Transaction
  ): Promise<ScheduleParticipant[]> {
    const result = await trx("schedule_participants")
      .insert(participants)
      .returning("*");
    return result;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    queryParams?: any
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    const offset = (page - 1) * limit;

    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46";
    const employeeIds = ["0199674d-4443-761b-b691-9dc8a6e12711"];

    const query = knex
      .with("date_series", (qb) => {
        qb.select(
          "e.id as employee_id",
          "e.full_name as employee_name",
          "e.role",
          "s.id as schedule_id",
          "s.title",
          "s.notes",
          knex.raw(`
        generate_series(
          MIN(st.start_date),
          MAX(COALESCE(st.end_date, st.start_date)),
          '1 day'
        )::date AS work_date
      `)
        )
          .from("employees as e")
          .join("schedule_participants as sp", "sp.employee_id", "e.id")
          .join("schedules as s", "s.id", "sp.schedule_id")
          .join("schedule_times as st", "st.schedule_id", "s.id")
          .andWhere("s.tenant_id", tenantId)
          .groupBy(
            "e.id",
            "e.full_name",
            "e.role",
            "s.id",
            "s.title",
            "s.notes"
          );
      })
      .with("schedule_times_per_day", (qb) => {
        qb.select(
          "ds.employee_id",
          "ds.employee_name",
          "ds.role",
          "ds.schedule_id",
          "ds.title",
          "ds.notes",
          "ds.work_date",
          knex.raw(`
        to_char(st.start_time, 'HH24:MI') || ' - ' || to_char(st.end_time, 'HH24:MI') AS time_range
      `)
        )
          .from("date_series as ds")
          .leftJoin("schedule_times as st", function () {
            this.on("st.schedule_id", "=", "ds.schedule_id").andOn(
              knex.raw(
                "ds.work_date BETWEEN st.start_date AND COALESCE(st.end_date, st.start_date)"
              )
            );
          });
      })
      .with("schedule_grouped_per_date", (qb) => {
        qb.select(
          "employee_id",
          "employee_name",
          "role",
          "notes",
          knex.raw("to_char(work_date, 'YYYY-MM-DD') as work_date"),
          knex.raw(`
        jsonb_agg(
          jsonb_build_object(
            'time', time_range,
            'title', title,
            'schedule_id', schedule_id
          )
          ORDER BY schedule_id
        ) AS schedules_for_day
      `)
        )
          .from("schedule_times_per_day")
          .groupBy(
            "employee_id",
            "employee_name",
            "role",
            "notes",
            "work_date"
          );
      })
      .select(
        "employee_id",
        "employee_name as employee",
        "role",
        knex.raw(`
      jsonb_object_agg(
        work_date,
        schedules_for_day
        ORDER BY work_date
      ) AS schedule
    `)
      )
      .from("schedule_grouped_per_date")
      .groupBy("employee_id", "employee_name", "role")
      .orderBy("employee_name");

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

  async findById(id: string): Promise<any> {
    let query= knex.select([
      "s.*",
      knex.raw(`
        json_agg(
          DISTINCT jsonb_build_object(
            'id', st.id,
            'start_date', st.start_date,
            'end_date', st.end_date,
            'start_time', st.start_time,
            'end_time', st.end_time,
            'repeat_days', st.repeat_days
          )
          ORDER BY st.start_date, st.start_time
        ) FILTER (WHERE st.id IS NOT NULL) AS times
      `),
      knex.raw(`
        json_agg(
          DISTINCT jsonb_build_object(
            'employee_id', sp.employee_id,
            'full_name', e.full_name,
            'role', e.role
          )
          ORDER BY sp.employee_id
        ) FILTER (WHERE sp.employee_id IS NOT NULL) AS participants
      `),
    ]).from("schedules as s")
      .where("s.id", id)
      .leftJoin("schedule_times as st", "s.id", "st.schedule_id")
      .leftJoin("schedule_participants as sp", "s.id", "sp.schedule_id")
      .first();

    return query;
  }

  async findByEmployeeId(employeeId: string): Promise<any> {
    return knex("schedules as s")
      .where("sp.employee_id", employeeId)
      .leftJoin("schedule_times as st", "s.id", "st.schedule_id")
      .leftJoin("schedule_participants as sp", "s.id", "sp.schedule_id")
      .select("s.*", "st.*", "sp.employee_id")
  }

  async update(id: string, data: Partial<Schedule>): Promise<Schedule> {
    const [result] = await knex("schedules")
      .where({ id })
      .update(data)
      .returning("*");
    return result;
  }

  async updateTrx(
    id: string,
    data: Partial<Schedule>,
    trx: Knex.Transaction
  ): Promise<Schedule> {
    const [result] = await trx("schedules")
      .where({ id })
      .update(data)
      .returning("*");
    return result;
  }

  async delete(id: string): Promise<number> {
    return knex("schedules").where({ id }).del();
  }

  async getCalendarEvents(employeeId?: string, startDate?: Date, endDate?: Date, tenantId?: string): Promise<any[]> {
    let query = knex
    .with('calendar', (qb) => {
      qb.select(knex.raw(`generate_series(?::date, ?::date, '1 day') as day`, [startDate, endDate]));
    })
    .select('c.day')
    .from('calendar as c')
    .leftJoin('schedule_times as st', function () {
      this.on('st.start_date', '<=', knex.ref('c.day'))
        .andOn(function () {
          this.on('st.end_date', '>=', knex.ref('c.day')).orOnNull('st.end_date');
        });
    })
    .leftJoin('schedules as s', function () {
      this.on('s.id', '=', 'st.schedule_id')
        .andOn(function () {
          this.on(knex.raw(`st.repeat_days IS NULL OR c.day::text ILIKE ANY (ARRAY(SELECT unnest(st.repeat_days)))`));
          this.on('s.tenant_id', '=', knex.raw('?', [tenantId]));
        });
    })
    .groupBy('c.day')
    .orderBy('c.day')
    .select(
      knex.raw(`
        COALESCE(
          json_agg(
            json_build_object(
              'id', st.id,
              'title', s.title,
              'start_time', st.start_time,
              'end_time', st.end_time,
              'color', COALESCE(s.color, '#000000')
            )
          ) FILTER (WHERE st.id IS NOT NULL),
          '[]'
        ) as shifts
      `),
      knex.raw('COUNT(st.id) as shift_count')
    );

    if (employeeId) {
      query = query
        .join('schedule_participants as sp', 's.id', 'sp.schedule_id')
        .where('sp.employee_id', employeeId);
    }

    if (startDate) {
      query = query.where('c.day', '>=', startDate);
    }

    if (endDate) {
      query = query.where('c.day', '<', endDate);
    }

    query.orderBy('c.day', 'asc');

    return query;
  }
}
