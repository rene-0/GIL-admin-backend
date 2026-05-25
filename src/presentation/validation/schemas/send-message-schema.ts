import Joi from "joi"
import { PG_BIGINT_POSITIVE } from "./custom/pg-big-int"

export const sendMessageSchema = Joi.object({
  content: Joi.string().required(),
  conversationId: PG_BIGINT_POSITIVE.required(),
  adminId: PG_BIGINT_POSITIVE.required(),
})
