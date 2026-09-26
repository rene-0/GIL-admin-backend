import Joi from "joi"

export const getProductsSchema = Joi.object({
  active: Joi.boolean().optional(),
  offset: Joi.number().integer().min(0).default(0),
  limit: Joi.number().integer().min(1).max(100).default(10),
  name: Joi.string().trim().optional(),
  ids: Joi.array()
  .items(Joi.string().trim())
  .single()
  .optional()
})
