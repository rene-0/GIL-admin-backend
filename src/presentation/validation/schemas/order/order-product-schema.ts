import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'

export const orderProductSchema = Joi.object({
  id: PG_BIGINT_POSITIVE.required(),
  quantity: Joi.number().integer().min(1).max(10000).strict().required(),
  modifications: Joi.array().items(Joi.object({
    ingredientId: PG_BIGINT_POSITIVE.required(),
    type: Joi.string().valid('add', 'remove').required(),
    quantity: Joi.number().integer().min(1).max(1000).strict().required(),
  }).prefs({ stripUnknown: false })).unique('ingredientId').max(100).default([]),
}).prefs({ stripUnknown: false })
