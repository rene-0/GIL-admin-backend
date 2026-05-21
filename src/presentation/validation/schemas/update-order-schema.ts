import Joi from "joi"

export const updateOrderSchema = Joi.object({
  id: Joi.string().required(),
  status: Joi.string().valid("canceled", "pending", "accepted", "done"),
  contactId: Joi.string(),
  conversationId: Joi.string(),
  userId: Joi.string(),
  adminId: Joi.string(),
  products: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        ingredients: Joi.array().items(Joi.string()).min(1).required(),
      }),
    )
    .min(1),
}).or("status", "contactId", "conversationId", "userId", "adminId", "products")
