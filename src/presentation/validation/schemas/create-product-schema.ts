import Joi from "joi"

export const createProductSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().positive().required(),
  ingredientIds: Joi.array().items(Joi.number().min(1)).min(1).required(),
})
