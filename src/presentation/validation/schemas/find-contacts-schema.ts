import Joi from 'joi'

export const findContactsSchema = Joi.object({ query: Joi.string().trim().required() })
