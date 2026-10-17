import { Router } from 'express'
import { composeStockContext } from '../composition/stock-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { movementSchema, movementsQuerySchema, stockIdSchema, stockItemSchema, stockItemsQuerySchema } from '../../presentation/validation/schemas/stock-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeStockContext()
  router.use(isAuth)
  router.get('/items', validate(stockItemsQuerySchema, 'query'), adaptRoute(controllers.list))
  router.post('/items', validate(stockItemSchema), adaptRoute(controllers.create))
  router.post('/movements', validate(movementSchema), adaptRoute(controllers.move))
  router.get('/movements', validate(movementsQuerySchema, 'query'), adaptRoute(controllers.movements))
  router.get('/orders/:id', validate(stockIdSchema, 'params'), adaptRoute(controllers.order))
  return { path: '/stock', router }
}
