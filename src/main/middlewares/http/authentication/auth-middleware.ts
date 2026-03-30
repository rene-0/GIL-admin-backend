import { adaptMiddleware } from "../../../adapters/express/express-middleware-adapter"
import { makeAuthMiddlewareController } from "../../../factories/middleware/http/authentication/auth-middleware-controller-factory"

export const isAuth = adaptMiddleware(makeAuthMiddlewareController())
