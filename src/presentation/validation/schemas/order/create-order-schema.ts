import { PG_BIGINT_POSITIVE } from '../custom/pg-big-int'
import Joi from "joi"

export const createOrderSchema = Joi.object({
  tableId: PG_BIGINT_POSITIVE.allow(null),
  products: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        ingredients: Joi.array().items(Joi.string()).min(1).required(),
        removedIngredients: Joi.array().items(Joi.string()).default([]),
      }),
    )
    .min(1)
    .required(),
  contactId: PG_BIGINT_POSITIVE.optional(),
  address: Joi.string().allow(null, '').required(),
  paymentType: Joi.string().valid('money', 'card').required(),
  deliveryType: Joi.string().valid('delivery', 'takeout', 'dine_in').required(),
})
