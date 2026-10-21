import Joi from 'joi'
import { PG_BIGINT_POSITIVE } from './custom/pg-big-int'

const name = Joi.string().trim().min(1).max(60)
export const tableIdSchema = Joi.object({ id: PG_BIGINT_POSITIVE.required() })
export const createTableSchema = Joi.object({ name: name.required() })
export const updateTableSchema = Joi.object({ name, active: Joi.boolean() }).or('name', 'active')
