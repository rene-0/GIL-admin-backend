import { NextFunction, Request, Response } from 'express'
import { HttpController } from '../../../presentation/protocols/http/http-controller'

export const adaptRoute = (controller: HttpController) => {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      const validatedRequest = response.locals.validatedRequest ?? {}
      const httpResponse = await controller.handle({
        body: validatedRequest.body ?? request.body ?? {},
        params: validatedRequest.params ?? request.params,
        query: validatedRequest.query ?? request.query,
        headers: request.headers,
        cookies: request.cookies ?? {},
        auth: response.locals.auth,
        validated: response.locals.validated,
      })

      if (httpResponse.headers) {
        response.set(httpResponse.headers)
      }
      for (const cookie of httpResponse.cookies ?? []) {
        response.cookie(cookie.name, cookie.value, cookie.options)
      }
      response.status(httpResponse.statusCode)
      if (httpResponse.statusCode === 204) {
        return response.end()
      }
      if (Buffer.isBuffer(httpResponse.body) || typeof httpResponse.body === 'string') {
        return response.send(httpResponse.body)
      }
      return response.json(httpResponse.body)
    } catch (error) {
      next(error)
    }
  }
}
