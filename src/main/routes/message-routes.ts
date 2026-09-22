import { Router } from 'express'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { makeGetMessagesController } from '../factories/controllers/http/message/get-messages-controller-factory'
import { makeSendMessageController } from '../factories/controllers/http/message/send-message-controller-factory'
import { makeGetMediaController } from '../factories/controllers/http/media/get-media-controller-factory'
import { isAuth } from '../middlewares/http/authentication/auth-middleware'

export default (router: Router): void => {
  router.post('/messages', isAuth, adaptRoute(makeSendMessageController()))
  router.get('/messages', isAuth, adaptRoute(makeGetMessagesController()))
  router.get('/media/:mediaId', isAuth, adaptRoute(makeGetMediaController()))
}
