import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'
import { orderProductSchema } from './order-product-schema'

export const createOrderSchema = Joi.object({
  tableId: PG_BIGINT_POSITIVE.allow(null),
  products: Joi.array().items(orderProductSchema).min(1).max(100).required(),
  contactId: PG_BIGINT_POSITIVE.optional(),
  address: Joi.string().allow(null, '').required(),
  paymentType: Joi.string().valid('money', 'card').required(),
  deliveryType: Joi.string().valid('delivery', 'takeout', 'dine_in').required(),
})
