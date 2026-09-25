import { QueueWhatsappEvent } from '../../data/use-cases/whatsapp/queue-whatsapp-event'
import { WebhookEventsRepository } from '../../infrastructure/db/postgres/repositories/webhook-events-repository'
import { WhatsappWebhookChallengeController } from '../../presentation/controllers/http/webhook/whatsapp-webhook-challenge-controller'
import { WhatsappWebhookController } from '../../presentation/controllers/http/webhook/whatsapp-webhook-controller'

export const composeWebhookContext = () => {
  const repository = new WebhookEventsRepository()
  return {
    receive: new WhatsappWebhookController(new QueueWhatsappEvent(repository)),
    challenge: new WhatsappWebhookChallengeController(),
  }
}

