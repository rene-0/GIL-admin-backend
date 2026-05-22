import Joi from "joi"

export const updateConversationSchema = Joi.object({
  id: Joi.string().required(),
  mode: Joi.string().valid("ai", "agent").optional(),
  adminId: Joi.string().allow(null).optional(),
  status: Joi.string().valid("open", "closed").optional(),
}).or("mode", "adminId", "status")
