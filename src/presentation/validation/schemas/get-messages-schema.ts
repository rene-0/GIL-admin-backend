import Joi from "joi"

export const getMessagesSchema = Joi.object({
  contactId: Joi.string().required(),
})
