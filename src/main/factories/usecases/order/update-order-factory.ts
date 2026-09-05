import { UpdateOrder } from "../../../../data/use-cases/order/update-order"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeUpdateOrder = () => {
  const orderRepository = new OrderRepository()
  return new UpdateOrder(orderRepository, orderRepository, new ConfigurationRepository())
}
