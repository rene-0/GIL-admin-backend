import { Router } from 'express'
import { composeWebhookContext } from '../composition/webhook-context'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeWebhookContext()
  router.post('/', adaptRoute(controllers.receive))
  router.get('/', adaptRoute(controllers.challenge))
  return { path: '/whatsapp/wbehook', router }
}
