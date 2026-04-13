import Joi from "joi"

export const deleteProductSchema = Joi.object({
  id: Joi.string().required(),
})