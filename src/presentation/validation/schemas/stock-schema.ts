import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from './custom/pg-big-int'

const id = PG_BIGINT_POSITIVE
const amount = Joi.number().precision(3).min(-999999999999.999).max(999999999999.999).strict()
const pagination = {
  limit: Joi.number().integer().min(1).max(200).default(50),
  offset: Joi.number().integer().min(0).default(0),
}

export const stockItemSchema = Joi.object({ name: Joi.string().trim().min(1).max(200).required(), unit: Joi.string().valid('unit', 'g', 'ml').required() })
export const stockItemsQuerySchema = Joi.object({ ...pagination, name: Joi.string().trim().min(1).max(200) })
export const movementSchema = Joi.object({
  stockItemId: id.required(),
  type: Joi.string().valid('entry', 'adjustment', 'loss').required(),
  quantity: amount
    .invalid(0)
    .when('type', { is: 'entry', then: Joi.number().positive(), otherwise: Joi.when('type', { is: 'loss', then: Joi.number().negative() }) })
    .required(),
  reason: Joi.string().trim().min(1).max(500).required(),
})
export const movementsQuerySchema = Joi.object({ ...pagination, stockItemId: id, adminId: id })
export const stockIdSchema = Joi.object({ id: id.required() })
