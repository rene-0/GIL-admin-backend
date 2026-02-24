import { GetOrders } from "../../../../data/use-cases/order/get-orders"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeGetOrders = () => new GetOrders(new OrderRepository())
