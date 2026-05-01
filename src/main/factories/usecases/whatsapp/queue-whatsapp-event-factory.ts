import { QueueWhatsappEvent } from "../../../../data/use-cases/whatsapp/queue-whatsapp-event"
import { WebhookEventsRepository } from "../../../../infrastructure/db/postgres/repositories/webhook-events-repository"

export const makeQueueWhatsappEvent = () => {
  return new QueueWhatsappEvent(new WebhookEventsRepository())
}
