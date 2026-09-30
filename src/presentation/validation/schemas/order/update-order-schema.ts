import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'
import Joi from 'joi'

export const updateOrderSchema = Joi.object({
  id: Joi.string().required(),
  status: Joi.string().valid('canceled', 'pending', 'accepted', 'done'),
  contactId: Joi.string(),
  address: Joi.string().allow(null),
  paymentType: Joi.string().valid('money', 'card'),
  deliveryType: Joi.string().valid('delivery', 'takeout', 'dine_in'),
  tableId: PG_BIGINT_POSITIVE.allow(null),
  products: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        ingredients: Joi.array().items(Joi.string()).min(1).required(),
      }),
    )
    .min(1),
}).or('status', 'contactId', 'address', 'paymentType', 'deliveryType', 'products', 'tableId')
