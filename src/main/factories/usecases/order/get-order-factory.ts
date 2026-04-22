import { GetOrder } from "../../../../data/use-cases/order/get-order"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeGetOrder = () => new GetOrder(new OrderRepository())
