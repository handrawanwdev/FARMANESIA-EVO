import knex from "../../database/knex";
import { ShiftChange } from "./shiftChange.interface";

export class ShiftChangeRepository {
  constructor() {}

  // Define controller methods here
  async create(shiftChange: Partial<ShiftChange>): Promise<ShiftChange> {
    const [newShiftChange] = await knex<ShiftChange>("shifts")
      .insert(shiftChange)
      .returning("*");
    return newShiftChange;
  }

  async findById(id: string): Promise<ShiftChange | null> {
    const shiftChange = await knex<ShiftChange>("shifts").where({ id }).first();
    return shiftChange || null;
  }

  async update(
    id: string,
    updates: Partial<ShiftChange>
  ): Promise<ShiftChange | null> {
    const [updatedShiftChange] = await knex<ShiftChange>("shifts")
      .where({ id })
      .update(updates)
      .returning("*");
    return updatedShiftChange || null;
  }

  async delete(id: string): Promise<void> {
    await knex<ShiftChange>("shifts").where({ id }).del();
  }

  async findAll(): Promise<ShiftChange[]> {
    const shiftChanges = knex
      .select(
        "shifts.*",
        knex.raw(
          "EXTRACT(EPOCH FROM (shifts.close_time - shifts.open_time)) AS duration_seconds"
        ),
        knex.raw("COALESCE(shifts.closed_by IS NOT NULL, false) AS is_closed"),
        knex.raw(
          "COALESCE(shifts.handover_to IS NOT NULL, false) AS is_handover"
        ),
        knex.raw("COALESCE(shifts.opened_by IS NOT NULL, false) AS is_opened"),
        knex.raw("opened_by_user.name as opened_by_name"),
        knex.raw("closed_by_user.name as closed_by_name"),
        knex.raw("handover_to_user.name as handover_to_name")
      )
      .from("shifts");
    shiftChanges.innerJoin(
      "users as opened_by_user",
      "shifts.opened_by",
      "opened_by_user.id"
    );
    shiftChanges.leftJoin(
      "users as closed_by_user",
      "shifts.closed_by",
      "closed_by_user.id"
    );
    shiftChanges.leftJoin(
      "users as handover_to_user",
      "shifts.handover_to",
      "handover_to_user.id"
    );

    shiftChanges.whereBetween("shifts.open_time", [
      knex.raw("NOW() - INTERVAL '7 day'"),
      knex.raw("NOW() + INTERVAL '1 day'"),
    ]);

    shiftChanges.orderBy("shifts.open_time", "desc");

    console.log(shiftChanges.toQuery());

    return shiftChanges;
  }

  async findActiveShift(tenantId: string): Promise<any> {
    const activeShift = knex
      .select(
        "shifts.*",
        knex.raw("COALESCE(shifts.closed_by IS NOT NULL, false) AS is_closed"),
        knex.raw(
          "COALESCE(shifts.handover_to IS NOT NULL, false) AS is_handover"
        ),
        knex.raw("COALESCE(shifts.opened_by IS NOT NULL, false) AS is_opened"),
        knex.raw("opened_by_user.name as opened_by_name"),
        knex.raw("closed_by_user.name as closed_by_name"),
        knex.raw("handover_to_user.name as handover_to_name")
      )
      .from("shifts");
    activeShift.innerJoin(
      "users as opened_by_user",
      "shifts.opened_by",
      "opened_by_user.id"
    );
    activeShift.leftJoin(
      "users as closed_by_user",
      "shifts.closed_by",
      "closed_by_user.id"
    );
    activeShift.leftJoin(
      "users as handover_to_user",
      "shifts.handover_to",
      "handover_to_user.id"
    );
    activeShift.whereNull("close_time").andWhere("tenant_id", tenantId);

    activeShift.first();
    return activeShift;
  }
}
