import Joi from "joi"

export const updateProductSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string().optional(),
  price: Joi.number().positive().optional(),
  ingredientIds: Joi.array().items(Joi.number().min(1)).min(1).required(),
})
