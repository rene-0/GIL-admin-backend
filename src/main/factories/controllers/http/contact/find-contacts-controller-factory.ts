import { FindContactsController } from "../../../../../presentation/controllers/http/contact/find-contacts-controller"
import { makeFindContacts } from "../../../usecases/contact/find-contacts-factory"

export const makeFindContactsController = (): FindContactsController => {
  return new FindContactsController(makeFindContacts())
}
