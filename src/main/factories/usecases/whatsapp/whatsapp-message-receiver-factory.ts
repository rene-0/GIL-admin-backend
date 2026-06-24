import { WhatsappMessageHandler } from "../../../../data/use-cases/whatsapp/whatsapp-message-handler"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contact-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { WebhookEventsRepository } from "../../../../infrastructure/db/postgres/repositories/webhook-events-repository"
import { makeFindOrCreateConversation } from "../conversation/find-or-create-conversation-factory"

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageHandler(new WebhookEventsRepository(), new MessageRepository(), new ContactsRepository(), makeFindOrCreateConversation())
}
