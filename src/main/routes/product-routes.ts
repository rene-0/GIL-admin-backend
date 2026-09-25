import { Router } from 'express'
import { composeProductContext } from '../composition/product-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { createProductSchema } from '../../presentation/validation/schemas/create-product-schema'
import { deleteProductSchema } from '../../presentation/validation/schemas/delete-product-schema'
import { getProductsSchema } from '../../presentation/validation/schemas/get-products-schema'
import { updateProductSchema } from '../../presentation/validation/schemas/update-product-schema'
import { idSchema } from '../../presentation/validation/schemas/common/id-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeProductContext()
  router.use(isAuth)
  router.post('/', validate(createProductSchema), adaptRoute(controllers.create))
  router.get('/', validate(getProductsSchema, 'query'), adaptRoute(controllers.list))
  router.get('/:id', validate(idSchema, 'params'), adaptRoute(controllers.get))
  router.put('/:id', validate(updateProductSchema, ['params', 'body']), adaptRoute(controllers.update))
  router.delete('/:id', validate(deleteProductSchema, 'params'), adaptRoute(controllers.delete))
  return { path: '/products', router }
}
