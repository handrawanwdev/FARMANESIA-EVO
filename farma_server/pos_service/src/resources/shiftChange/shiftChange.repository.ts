
import knex from "../../database/knex";
import { ShiftChange } from './shiftChange.interface';

export class ShiftChangeRepository {
  constructor() {}

  // Define controller methods here
  async create(shiftChange: Partial<ShiftChange>): Promise<ShiftChange> {
    const [newShiftChange] = await knex<ShiftChange>('shifts')
      .insert(shiftChange)
      .returning('*');
    return newShiftChange;
  }

  async findById(id: string): Promise<ShiftChange | null> {
    const shiftChange = await knex<ShiftChange>('shifts')
      .where({ id })
      .first();
    return shiftChange || null;
  }

  async update(id: string, updates: Partial<ShiftChange>): Promise<ShiftChange | null> {
    const [updatedShiftChange] = await knex<ShiftChange>('shifts')
      .where({ id })
      .update(updates)
      .returning('*');
    return updatedShiftChange || null;
  }

  async delete(id: string): Promise<void> {
    await knex<ShiftChange>('shifts')
      .where({ id })
      .del();
  }

}
