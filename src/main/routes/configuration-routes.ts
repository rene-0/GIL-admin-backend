import { Router } from 'express'
import { composeConfigurationContext } from '../composition/configuration-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { updateConfigurationSchema } from '../../presentation/validation/schemas/update-configuration-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeConfigurationContext()
  router.use(isAuth)
  router.get('/', adaptRoute(controllers.get))
  router.put('/', validate(updateConfigurationSchema), adaptRoute(controllers.update))
  return { path: '/configurations', router }
}
