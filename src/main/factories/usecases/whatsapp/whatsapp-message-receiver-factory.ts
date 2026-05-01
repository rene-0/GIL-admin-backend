import { WhatsappMessageHandler } from "../../../../data/use-cases/whatsapp/whatsapp-message-handler"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { WebhookEventsRepository } from "../../../../infrastructure/db/postgres/repositories/webhook-events-repository"

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageHandler(new WebhookEventsRepository(), new MessageRepository(), new ContactsRepository(), new ConversationsRepository())
}
