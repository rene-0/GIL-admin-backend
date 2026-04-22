import Joi from "joi"

export const updateOrderSchema = Joi.object({
  id: Joi.string().required(),
  status: Joi.string().valid("canceled", "pending", "accepted", "done").required(),
})
