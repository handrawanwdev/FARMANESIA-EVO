import Joi from 'joi';

export const initSchema = Joi.object({
    data: Joi.string().required(),
});