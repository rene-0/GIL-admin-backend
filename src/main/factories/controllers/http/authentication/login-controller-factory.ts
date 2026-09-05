import { LoginController } from '../../../../../presentation/controllers/http/authentication/login-controller'
import { SchemaValidator } from '../../../../../presentation/validation/schema-validator'
import { loginSchema } from '../../../../../presentation/validation/schemas/login-schema'
import { makeAuthentication } from '../../../usecases/authentication/authentication-factory'
import { makeCanLogin } from '../../../usecases/can/can-login-factory'
import { makeGetConfiguration } from '../../../usecases/configuration/get-configuration-factory'

export const makeLoginController = (): LoginController => {
  return new LoginController(makeCanLogin(), makeAuthentication(), makeGetConfiguration(), new SchemaValidator(loginSchema))
}
