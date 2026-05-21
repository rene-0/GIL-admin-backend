import Joi from "joi"

export const getConversationsSchema = Joi.object({
  status: Joi.string().valid("open", "closed"),
})
