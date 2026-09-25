import { NextFunction, Request, Response } from 'express'
import { Middleware } from '../../../presentation/protocols/http/middleware'

export const adaptMiddleware = (middleware: Middleware) => {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      response.locals.auth = await middleware.handle({
        accessToken: request.headers.authorization,
        headers: request.headers,
      })
      next()
    } catch (error) {
      next(error)
    }
  }
}
