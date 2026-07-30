import Joi from "joi"

export const deleteOpeningHourExceptionSchema = Joi.object({
  id: Joi.number().min(1).required(),
})
