import Joi from "joi"

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
export const updateOpeningHourSchema = Joi.object({
  id: Joi.number().min(1).required(),
  enabled: Joi.boolean().optional(),
  openingPeriods: Joi.array().items(
    Joi.object({
      start: Joi.string().pattern(timeRegex).allow(null).optional(),
      end: Joi.string().pattern(timeRegex).allow(null).optional(),
    }),
  ),
})
