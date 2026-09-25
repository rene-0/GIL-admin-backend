import { Router } from 'express'
import { composeContactContext } from '../composition/contact-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { findContactsSchema } from '../../presentation/validation/schemas/find-contacts-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeContactContext()
  router.use(isAuth)
  router.get('/search', validate(findContactsSchema, 'query'), adaptRoute(controllers.find))
  router.get('/', adaptRoute(controllers.list))
  return { path: '/contacts', router }
}
