import { AuthMiddlewareController } from "../../../../../presentation/middleware/http/authentication/auth-middleware-controller"
import { makeDoesAccountExists } from "../../../usecases/authentication/does-account-exists-factory"
import { makeIsAccessTokenValid } from "../../../usecases/authentication/is-access-token-valid-factory"

export const makeAuthMiddlewareController = (): AuthMiddlewareController => {
  return new AuthMiddlewareController(makeDoesAccountExists(), makeIsAccessTokenValid())
}
