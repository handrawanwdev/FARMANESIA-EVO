// schedules.schema.ts
import Joi from "joi";

export const scheduleSchema = Joi.object({
  title: Joi.string().max(255).required(),
  description: Joi.string().allow(null, ""),
  location: Joi.string().max(255).required(),
  all_day: Joi.boolean().default(false),
  color: Joi.string().max(10).default("#000000"),
  notes: Joi.string().allow(null, ""),
  schedule_type: Joi.string().valid("single", "range", "recurring").required(),
  times: Joi.array().items(
    Joi.object({
      start_date: Joi.date().required(),
      end_date: Joi.date().allow(null),
      start_time: Joi.string().required(),
      end_time: Joi.string().required(),
      repeat_days: Joi.array().items(Joi.string()).allow(null),
    })
  ),

  participants: Joi.array().items(
    Joi.object({
      employee_id: Joi.string().uuid().required(),
    })
  ),
});

export const scheduleUpdateSchema = Joi.object({
  title: Joi.string().max(255),
  description: Joi.string().allow(null, ""),
  location: Joi.string().max(255),
  all_day: Joi.boolean(),
  color: Joi.string().max(10),
  notes: Joi.string().allow(null, ""),
  schedule_type: Joi.string().valid("single", "range", "recurring"),
  times: Joi.array().items(
    Joi.object({
      start_date: Joi.date().required(),
      end_date: Joi.date().allow(null),
      start_time: Joi.string().required(),
      end_time: Joi.string().required(),
      repeat_days: Joi.array().items(Joi.string()).allow(null),
    })
  ),

  participants: Joi.array().items(
    Joi.object({
      employee_id: Joi.string().uuid().required(),
    })
  ),
});

export const scheduleIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const scheduleCalendarQuerySchema = Joi.object({
  employee_id: Joi.string().uuid().optional(),
  start_date: Joi.date().required(),
  end_date: Joi.date().required(),
});