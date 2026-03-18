import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeWhatsappWebhookChallengeController } from "../factories/controllers/http/webhook/whatsapp-webhook-challenge-controller-factory"
import { makeWhatsappWebhookController } from "../factories/controllers/http/webhook/whatsapp-webhook-controller-factory"

export default (router: Router): void => {
  router.post("/whatsapp/wbehook", adaptRoute(makeWhatsappWebhookController()))
  router.get("/whatsapp/wbehook", (req, res) => makeWhatsappWebhookChallengeController().handle(req, res))
}
