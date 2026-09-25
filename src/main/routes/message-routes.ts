import { Router } from 'express'
import { composeMessageContext } from '../composition/message-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'
import { validate } from '../middlewares/http/validation/validation-middleware'
import { getMessagesSchema } from '../../presentation/validation/schemas/get-messages-schema'
import { sendMessageSchema } from '../../presentation/validation/schemas/send-message-schema'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeMessageContext()
  router.use(isAuth)
  router.post('/messages', validate(sendMessageSchema), adaptRoute(controllers.send))
  router.get('/messages', validate(getMessagesSchema, 'query'), adaptRoute(controllers.list))
  router.get('/media/:mediaId', adaptRoute(controllers.media))
  return { path: '/', router }
}
