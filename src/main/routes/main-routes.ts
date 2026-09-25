import { Router } from 'express'
import { authenticationContext } from '../composition/authentication-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { loginSchema } from '../../presentation/validation/schemas/login-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  router.post('/login', validate(loginSchema), adaptRoute(authenticationContext.login))
  return { path: '/', router }
}
