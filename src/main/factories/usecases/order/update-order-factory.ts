import { UpdateOrder } from "../../../../data/use-cases/order/update-order"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeUpdateOrder = () => {
  const orderRepository = new OrderRepository()
  return new UpdateOrder(orderRepository, orderRepository)
}
