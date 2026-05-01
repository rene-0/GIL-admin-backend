import { WhatsappWebhookController } from "../../../../../presentation/controllers/http/webhook/whatsapp-webhook-controller"
import { makeQueueWhatsappEvent } from "../../../usecases/whatsapp/queue-whatsapp-event-factory"

export const makeWhatsappWebhookController = (): WhatsappWebhookController => {
  return new WhatsappWebhookController(makeQueueWhatsappEvent())
}
