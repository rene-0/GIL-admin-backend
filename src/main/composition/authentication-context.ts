import { Authentication } from '../../data/use-cases/authentication'
import { DoesAccountExists } from '../../data/use-cases/does-account-exists'
import { IsAccessTokenValid } from '../../data/use-cases/is-accesstoken-valid'
import { RefreshToken } from '../../data/use-cases/refresh-token'
import { CanLogin } from '../../data/use-cases/can/can-login'
import { GetConfiguration } from '../../data/use-cases/configuration/get-configuration'
import { AdminRepository } from '../../infrastructure/db/postgres/repositories/admin-repository'
import { ConfigurationRepository } from '../../infrastructure/db/postgres/repositories/configuration-repository'
import { LoginController } from '../../presentation/controllers/http/authentication/login-controller'
import { RefreshTokenController } from '../../presentation/controllers/http/authentication/refresh-token-controller'
import { AuthMiddlewareController } from '../../presentation/middleware/http/authentication/auth-middleware-controller'

const adminRepository = new AdminRepository()
const configurationRepository = new ConfigurationRepository()

export const authenticationContext = {
  login: new LoginController(new CanLogin(adminRepository), new Authentication(adminRepository), new GetConfiguration(configurationRepository)),
  refresh: new RefreshTokenController(new RefreshToken(adminRepository)),
  authMiddleware: new AuthMiddlewareController(new DoesAccountExists(adminRepository), new IsAccessTokenValid()),
}

