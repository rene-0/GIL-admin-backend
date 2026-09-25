import { RequestHandler } from 'express'
import { Schema } from 'joi'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { SchemaValidator } from '../../../../presentation/validation/schema-validator'

type Source = 'body' | 'params' | 'query' | Array<'body' | 'params' | 'query'>

export const validate = (schema: Schema, source: Source = 'body'): RequestHandler => {
  const sources = Array.isArray(source) ? source : [source]
  const validator = new SchemaValidator(schema)
  return (request, response, next) => {
    const input = Object.assign({}, ...sources.map((key) => request[key]))
    const result = validator.validate(input)
    if (!result.isValid) {
      next(
        new ApplicationError('VALIDATION_ERROR', 'A requisição contém campos inválidos.', {
          issues: result.errors.map(({ message, field }) => ({ message, path: field })),
        }),
      )
      return
    }
    response.locals.validated = result.value
    response.locals.validatedRequest ??= {}
    if (sources.length === 1) {
      response.locals.validatedRequest[sources[0]] = result.value
    } else {
      for (const key of sources) {
        const sourceValue = request[key] ?? {}
        response.locals.validatedRequest[key] = Object.fromEntries(
          Object.keys(sourceValue)
            .filter((field) => field in result.value)
            .map((field) => [field, result.value[field]]),
        )
      }
    }
    next()
  }
}
