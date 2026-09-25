import { adaptMiddleware } from "../../../adapters/express/express-middleware-adapter"
import { authenticationContext } from "../../../composition/authentication-context"

export const isAuth = adaptMiddleware(authenticationContext.authMiddleware)
