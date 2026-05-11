import { CanCreateOrder } from "../../../../data/use-cases/can/can-create-order"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

// To do: ContactsRepository should be ContactRepository
export const makeCanCreateOrder = (): CanCreateOrder => {
  return new CanCreateOrder(new ContactsRepository(), new OrderRepository())
}
