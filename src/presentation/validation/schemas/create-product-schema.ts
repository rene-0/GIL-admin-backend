import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from './custom/pg-big-int'
import { productRecipeSchema } from './product-recipe-schema'

export const createProductSchema = Joi.object({
  active: Joi.boolean().default(true),
  name: Joi.string().trim().max(255).required(),
  price: Joi.number().min(0).max(9999999999.99).precision(2).strict().required(),
  type: Joi.string().valid('composed', 'simple').required(),
  stockItemId: Joi.when('type', {
    is: 'simple',
    then: PG_BIGINT_POSITIVE.required(),
    otherwise: Joi.valid(null).default(null),
  }),
  recipe: productRecipeSchema.when('type', {
    is: 'composed', then: Joi.array().min(1).required(), otherwise: Joi.array().length(0).default([]),
  }),
})
