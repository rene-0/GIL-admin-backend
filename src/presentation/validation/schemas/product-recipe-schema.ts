import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from './custom/pg-big-int'

export const productRecipeSchema = Joi.array().items(Joi.object({
  ingredientId: PG_BIGINT_POSITIVE.required(),
  stockItemId: PG_BIGINT_POSITIVE.required(),
  quantity: Joi.number().min(0).max(999999999999.999).precision(3).strict().required(),
  canAdd: Joi.boolean().default(false),
  canRemove: Joi.boolean().default(false),
  additionalQuantity: Joi.number().min(0).max(999999999999.999).precision(3).strict().default(0),
  additionalPrice: Joi.number().min(0).max(9999999999.99).precision(2).strict().default(0),
  removalDiscount: Joi.number().min(0).max(9999999999.99).precision(2).strict().default(0),
})).unique('ingredientId').max(100)
