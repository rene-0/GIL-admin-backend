import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from './custom/pg-big-int'
import { productRecipeSchema } from './product-recipe-schema'

export const updateProductSchema = Joi.object({
  active: Joi.boolean().optional(),
  id: PG_BIGINT_POSITIVE.required(),
  name: Joi.string().trim().max(255).optional(),
  price: Joi.number().min(0).max(9999999999.99).precision(2).strict().optional(),
  type: Joi.string().valid('composed', 'simple').optional(),
  stockItemId: PG_BIGINT_POSITIVE.allow(null).optional(),
  recipe: productRecipeSchema.optional(),
}).or('name', 'price', 'active', 'type', 'stockItemId', 'recipe')
