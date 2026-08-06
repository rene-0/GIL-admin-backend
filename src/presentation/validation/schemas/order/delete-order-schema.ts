import Joi from "joi"

export const deleteOrderSchema = Joi.object({
  id: Joi.string().required(),
})
