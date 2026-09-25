import { Router } from 'express'
import { openingHoursContext } from '../composition/opening-hours-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { updateOpeningHourSchema } from '../../presentation/validation/schemas/opening-hour/update-opening-hour'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = openingHoursContext
  router.use(isAuth)
  router.get('/', adaptRoute(controllers.get))
  router.put('/:id', validate(updateOpeningHourSchema, ['params', 'body']), adaptRoute(controllers.update))
  return { path: '/opening-hours', router }
}
