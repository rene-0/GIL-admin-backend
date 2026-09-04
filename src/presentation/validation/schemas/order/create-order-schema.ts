import Joi from "joi"

export const createOrderSchema = Joi.object({
  products: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        ingredients: Joi.array().items(Joi.string()).min(1).required(),
        removedIngredients: Joi.array().items(Joi.string()).default([]),
      }),
    )
    .min(1)
    .required(),
  contactId: Joi.string().required(),
  address: Joi.string().allow(null, '').required(),
  paymentType: Joi.string().valid('money', 'card').required(),
  deliveryType: Joi.string().valid('delivery', 'takeout').required(),
})
