import { CreateOrder } from "../../../../data/use-cases/order/create-order"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeCreateOrder = () => new CreateOrder(new OrderRepository())
