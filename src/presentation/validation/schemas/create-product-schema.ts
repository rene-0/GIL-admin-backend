import Joi from "joi"

export const createProductSchema = Joi.object({
  active: Joi.boolean().default(true),
  name: Joi.string().required(),
  price: Joi.number().positive().required(),
  ingredientIds: Joi.array().items(Joi.number().min(1)).required(),
})
