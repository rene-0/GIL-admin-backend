import { WhatsappMessageReceiver } from "../../../../data/use-cases/whatsapp/whatsapp-message-receiver"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageReceiver(new MessageRepository(), new ContactsRepository())
}
