import Joi from "joi"

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/

export const updateOpeningHourExceptionSchema = Joi.object({
  id: Joi.number().min(1).required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  type: Joi.string().valid("open", "closed").required(),
  reason: Joi.string().required(),
  exceptionPeriods: Joi.array().items(
    Joi.object({
      start: Joi.string().pattern(timeRegex).required(),
      end: Joi.string().pattern(timeRegex).required(),
    }),
  ),
})
