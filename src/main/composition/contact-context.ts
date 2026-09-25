import { FindContacts } from '../../data/use-cases/contact/find-contacts'
import { GetContacts } from '../../data/use-cases/contact/get-contacts'
import { ContactsRepository } from '../../infrastructure/db/postgres/repositories/contact-repository'
import { FindContactsController } from '../../presentation/controllers/http/contact/find-contacts-controller'
import { GetContactsController } from '../../presentation/controllers/http/contact/get-contacts-controller'

export const composeContactContext = () => {
  const repository = new ContactsRepository()
  return {
    find: new FindContactsController(new FindContacts(repository)),
    list: new GetContactsController(new GetContacts(repository)),
  }
}

