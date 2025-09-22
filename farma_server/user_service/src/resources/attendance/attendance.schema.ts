// schemas/attendance.schema.ts
import Joi from 'joi';

export const createAttendanceSchema = Joi.object({
  employee_id: Joi.string().uuid().required(),
  time: Joi.string().required().regex(/^\d{2}:\d{2}:\d{2}$/), // Format HH:MM:SS
  date: Joi.string().required().regex(/^\d{4}-\d{2}-\d{2}$/), // Format YYYY-MM-DD
  // status: Joi.string().valid('present', 'late', 'absent').required(),
  reason: Joi.string().optional(),
});

export const updateAttendanceSchema = Joi.object({
  reason: Joi.string().optional(),
});

export const getAttendanceIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
