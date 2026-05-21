import Joi from "joi"

export const getMessagesSchema = Joi.object({
  conversationId: Joi.string().required(),
  offset: Joi.number().integer().min(0).default(0),
  limit: Joi.number().integer().min(1).max(100).default(20),
})
