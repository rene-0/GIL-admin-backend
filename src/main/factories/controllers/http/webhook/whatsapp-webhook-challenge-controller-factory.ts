import { WhatsappWebhookChallengeController } from "../../../../../presentation/controllers/http/webhook/whatsapp-webhook-challenge-controller"

export const makeWhatsappWebhookChallengeController = (): WhatsappWebhookChallengeController => {
  return new WhatsappWebhookChallengeController()
}
