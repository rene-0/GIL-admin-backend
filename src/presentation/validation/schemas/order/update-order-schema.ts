import Joi from 'joi'
import { orderProductSchema } from './order-product-schema'
import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'

export const updateOrderSchema = Joi.object({
  id: PG_BIGINT_POSITIVE.required(),
  status: Joi.string().valid('canceled', 'pending', 'accepted', 'done'),
  returnToStock: Joi.boolean(),
  contactId: PG_BIGINT_POSITIVE,
  address: Joi.string().allow(null),
  paymentType: Joi.string().valid('money', 'card'),
  deliveryType: Joi.string().valid('delivery', 'takeout'),
  products: Joi.array()
    .items(orderProductSchema)
    .min(1).max(100),
}).or('status', 'contactId', 'address', 'paymentType', 'deliveryType', 'products')
