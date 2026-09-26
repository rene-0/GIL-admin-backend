import { Router } from 'express'
import { adaptRoute } from '../adapters/express/express-route-adapters'
import { composeWebhookContext } from '../composition/webhook-context'
import { RouteModule } from './route-module'

export default (): RouteModule => {
  const router = Router()
  const controllers = composeWebhookContext()
  router.post('/', adaptRoute(controllers.receive))
  router.get('/', adaptRoute(controllers.challenge))
  return { path: '/whatsapp/wbehook', router }
}
