import { WhatsappWebhookChallengeController } from "../../../../../presentation/controllers/http/webhook/whatsapp-webhook-challenge"

export const makeWhatsappWebhookChallengeController = (): WhatsappWebhookChallengeController => {
  return new WhatsappWebhookChallengeController()
}
