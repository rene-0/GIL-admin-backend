import { GetContacts } from "../../../../data/use-cases/contact/get-contacts"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"

export const makeGetContacts = (): GetContacts => {
  return new GetContacts(new ContactsRepository())
}
