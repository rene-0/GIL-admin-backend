import { CanCreateOrder } from "../../../../data/use-cases/can/can-create-order"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contact-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeCanCreateOrder = (): CanCreateOrder => {
  return new CanCreateOrder(new ContactsRepository(), new OrderRepository())
}
