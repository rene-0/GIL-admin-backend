import { adaptMiddleware } from "../../../adapters/express/express-middleware-adapter"
import { makeAuthMiddleware } from "../../../factories/middleware/http/authentication/auth-middleware-factory"

export const isAuth = adaptMiddleware(makeAuthMiddleware())
