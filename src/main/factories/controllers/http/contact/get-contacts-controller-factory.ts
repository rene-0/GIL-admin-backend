import { GetContactsController } from "../../../../../presentation/controllers/http/contact/get-contacts-controller"
import { makeGetContacts } from "../../../usecases/contact/get-contacts-factory"

export const makeGetContactsController = (): GetContactsController => {
  return new GetContactsController(makeGetContacts())
}
