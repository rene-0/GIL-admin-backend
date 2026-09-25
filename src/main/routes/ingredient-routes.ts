import { Router } from 'express'
import { composeIngredientContext } from '../composition/ingredient-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { getIngredientsSchema } from '../../presentation/validation/schemas/get-ingredients-schema'
import { idSchema } from '../../presentation/validation/schemas/common/id-schema'
import { createIngredientSchema, updateIngredientSchema } from '../../presentation/validation/schemas/ingredient-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeIngredientContext()
  router.use(isAuth)
  router.post('/', validate(createIngredientSchema), adaptRoute(controllers.create))
  router.get('/', validate(getIngredientsSchema, 'query'), adaptRoute(controllers.list))
  router.get('/:id', validate(idSchema, 'params'), adaptRoute(controllers.get))
  router.put('/:id', validate(idSchema, 'params'), validate(updateIngredientSchema), adaptRoute(controllers.update))
  router.delete('/:id', validate(idSchema, 'params'), adaptRoute(controllers.delete))
  return { path: '/ingredients', router }
}
