import { CreateOrder } from "../../../../data/use-cases/order/create-order"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"

export const makeCreateOrder = () => new CreateOrder(new OrderRepository(), new ConfigurationRepository())
