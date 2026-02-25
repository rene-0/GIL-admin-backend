import { SendMessage } from "../../../../data/use-cases/message/send-message"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"

export const makeSendMessage = (): SendMessage => {
  return new SendMessage(new ContactsRepository(), new MessageRepository())
}
