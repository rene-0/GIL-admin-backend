import { Router } from 'express'
import { composeConversationContext } from '../composition/conversation-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { getConversationsSchema } from '../../presentation/validation/schemas/get-conversations-schema'
import { updateConversationSchema } from '../../presentation/validation/schemas/update-conversation-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeConversationContext()
  router.use(isAuth)
  router.get('/', validate(getConversationsSchema, 'query'), adaptRoute(controllers.list))
  router.put('/:id', validate(updateConversationSchema, ['params', 'body']), adaptRoute(controllers.update))
  return { path: '/conversations', router }
}
