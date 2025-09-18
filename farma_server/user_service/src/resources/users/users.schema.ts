import Joi from 'joi';

export const searchByUsernameSchema = Joi.object({
    search: Joi.string().optional(),
    limit: Joi.number().optional()
});