import { Router } from 'express'
import { openingHoursContext } from '../composition/opening-hours-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { createOpeningHourExceptionSchema } from '../../presentation/validation/schemas/opening-hour-exception/create-opening-hour-exception-schema'
import { deleteOpeningHourExceptionSchema } from '../../presentation/validation/schemas/opening-hour-exception/delete-opening-hour-exception-schema'
import { updateOpeningHourExceptionSchema } from '../../presentation/validation/schemas/opening-hour-exception/update-opening-hour-exception-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = openingHoursContext.exceptions
  router.use(isAuth)
  router.get('/', adaptRoute(controllers.list))
  router.post('/', validate(createOpeningHourExceptionSchema), adaptRoute(controllers.create))
  router.put('/:id', validate(updateOpeningHourExceptionSchema, ['params', 'body']), adaptRoute(controllers.update))
  router.delete('/:id', validate(deleteOpeningHourExceptionSchema, 'params'), adaptRoute(controllers.delete))
  return { path: '/opening-hour-exceptions', router }
}
