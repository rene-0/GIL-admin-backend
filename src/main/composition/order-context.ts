import { TableRepository } from '../../infrastructure/db/postgres/repositories/table-repository'
import { CanCreateOrder } from '../../data/use-cases/can/can-create-order'
import { CreateOrder } from '../../data/use-cases/order/create-order'
import { DeleteOrder } from '../../data/use-cases/order/delete-order'
import { GetOrder } from '../../data/use-cases/order/get-order'
import { GetOrders } from '../../data/use-cases/order/get-orders'
import { UpdateOrder } from '../../data/use-cases/order/update-order'
import { ConfigurationRepository } from '../../infrastructure/db/postgres/repositories/configuration-repository'
import { ContactsRepository } from '../../infrastructure/db/postgres/repositories/contact-repository'
import { OrderRepository } from '../../infrastructure/db/postgres/repositories/order-repository'
import { CreateOrderController } from '../../presentation/controllers/http/order/create-order-controller'
import { DeleteOrderController } from '../../presentation/controllers/http/order/delete-order-controller'
import { GetOrderController } from '../../presentation/controllers/http/order/get-order-controller'
import { GetOrdersController } from '../../presentation/controllers/http/order/get-orders-controller'
import { UpdateOrderController } from '../../presentation/controllers/http/order/update-order-controller'

export const composeOrderContext = () => {
  const repository = new OrderRepository()
  const tableRepository = new TableRepository()
  const configurationRepository = new ConfigurationRepository()
  return {
    create: new CreateOrderController(new CreateOrder(repository, configurationRepository, tableRepository), new CanCreateOrder(new ContactsRepository(), repository)),
    list: new GetOrdersController(new GetOrders(repository)),
    get: new GetOrderController(new GetOrder(repository)),
    update: new UpdateOrderController(new UpdateOrder(repository, repository, configurationRepository, tableRepository)),
    delete: new DeleteOrderController(new DeleteOrder(repository)),
  }
}

