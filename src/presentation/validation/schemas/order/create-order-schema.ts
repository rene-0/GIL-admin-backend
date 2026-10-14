import Joi from "joi"
import { orderProductSchema } from './order-product-schema'
import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'

export const createOrderSchema = Joi.object({
  products: Joi.array()
    .items(orderProductSchema)
    .min(1)
    .max(100)
    .required(),
  contactId: PG_BIGINT_POSITIVE.required(),
  address: Joi.string().allow(null, '').required(),
  paymentType: Joi.string().valid('money', 'card').required(),
  deliveryType: Joi.string().valid('delivery', 'takeout').required(),
})
