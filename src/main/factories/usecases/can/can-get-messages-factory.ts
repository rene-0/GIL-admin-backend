import { CanGetMessages } from "../../../../data/use-cases/can/can-get-messages"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"

export const makeCanGetMessages = (): CanGetMessages => {
  return new CanGetMessages(new ContactsRepository())
}
