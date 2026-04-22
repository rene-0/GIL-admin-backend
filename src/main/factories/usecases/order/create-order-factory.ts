import { CreateOrder } from "../../../../data/use-cases/order/create-order"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeCreateOrder = () => {
  const orderRepository = new OrderRepository()
  return new CreateOrder(orderRepository, orderRepository)
}
