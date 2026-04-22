import { DeleteOrder } from "../../../../data/use-cases/order/delete-order"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeDeleteOrder = () => new DeleteOrder(new OrderRepository())
