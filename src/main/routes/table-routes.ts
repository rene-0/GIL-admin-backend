import { Router } from 'express'
import { createTableSchema, tableIdSchema, updateTableSchema } from '../../presentation/validation/schemas/table-schema'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { composeTableContext } from '../composition/table-context'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeTableContext()
  router.use(isAuth)
  router.get('/', adaptRoute(controllers.list))
  router.post('/', validate(createTableSchema), adaptRoute(controllers.create))
  router.put('/:id', validate(tableIdSchema, 'params'), validate(updateTableSchema), adaptRoute(controllers.update))
  router.delete('/:id', validate(tableIdSchema, 'params'), adaptRoute(controllers.delete))
  return { path: '/tables', router }
}
