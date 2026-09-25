import { ErrorRequestHandler } from 'express'
import { ApplicationError } from '../../../domain/errors/application-error'
import { presentHttpError } from '../../../presentation/errors/http-error-presenter'

export const expressErrorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const presented = presentHttpError(error)
  if (!(error instanceof ApplicationError) || presented.statusCode >= 500) {
    console.error(error)
  }
  response.status(presented.statusCode).json(presented.body)
}
