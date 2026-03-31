import { NextFunction, Request, Response } from "express"
import { Middleware } from "../../../presentation/protocols/http/middleware"

export const adaptMiddleware = (middleware: Middleware) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const request = {
      accessToken: req?.headers["Authorization"] || req?.headers["authorization"],
      ...(req.headers || {}),
    }
    const httpResponse = await middleware.handle(request)
    if (httpResponse.statusCode === 200) {
      next()
    } else {
      res.status(httpResponse.statusCode).json({
        error: httpResponse.body.message,
      })
    }
  }
}
