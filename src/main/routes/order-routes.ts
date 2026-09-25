import { Router } from 'express'
import { composeOrderContext } from '../composition/order-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { createOrderSchema } from '../../presentation/validation/schemas/order/create-order-schema'
import { deleteOrderSchema } from '../../presentation/validation/schemas/order/delete-order-schema'
import { getOrdersSchema } from '../../presentation/validation/schemas/order/get-orders-schema'
import { updateOrderSchema } from '../../presentation/validation/schemas/order/update-order-schema'
import { idSchema } from '../../presentation/validation/schemas/common/id-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeOrderContext()
  router.use(isAuth)
  router.post('/', validate(createOrderSchema), adaptRoute(controllers.create))
  router.get('/', validate(getOrdersSchema, 'query'), adaptRoute(controllers.list))
  router.get('/:id', validate(idSchema, 'params'), adaptRoute(controllers.get))
  router.put('/:id', validate(updateOrderSchema, ['params', 'body']), adaptRoute(controllers.update))
  router.delete('/:id', validate(deleteOrderSchema, 'params'), adaptRoute(controllers.delete))
  return { path: '/orders', router }
}
