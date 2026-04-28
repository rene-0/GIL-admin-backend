import { WhatsappWebhookController } from "../../../../../presentation/controllers/http/webhook/whatsapp-webhook-controller"
import { makeWhatsappMessageReceiver } from "../../../usecases/whatsapp/whatsapp-message-receiver-factory"

export const makeWhatsappWebhookController = (): WhatsappWebhookController => {
  return new WhatsappWebhookController(makeWhatsappMessageReceiver())
}
