import Joi from "joi"

export const updateProductSchema = Joi.object({
  active: Joi.boolean().optional(),
  id: Joi.string().required(),
  name: Joi.string().optional(),
  price: Joi.number().positive().optional(),
  ingredientIds: Joi.array().items(Joi.number().min(1)).optional(),
})
