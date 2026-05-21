import { FindContacts } from "../../../../data/use-cases/contact/find-contacts"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"

export const makeFindContacts = (): FindContacts => {
  return new FindContacts(new ContactsRepository())
}
