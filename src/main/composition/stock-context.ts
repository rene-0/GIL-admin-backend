import { CreateStockItem } from '../../data/use-cases/stock/create-stock-item'
import { CreateStockMovement } from '../../data/use-cases/stock/create-stock-movement'
import { GetOrderStock } from '../../data/use-cases/stock/get-order-stock'
import { GetStockItems } from '../../data/use-cases/stock/get-stock-items'
import { GetStockMovements } from '../../data/use-cases/stock/get-stock-movements'
import { OrderStockRepository } from '../../infrastructure/db/postgres/repositories/order-stock-repository'
import { StockItemRepository } from '../../infrastructure/db/postgres/repositories/stock-item-repository'
import { CreateStockItemController } from '../../presentation/controllers/http/stock/create-stock-item-controller'
import { CreateStockMovementController } from '../../presentation/controllers/http/stock/create-stock-movement-controller'
import { GetOrderStockController } from '../../presentation/controllers/http/stock/get-order-stock-controller'
import { GetStockItemsController } from '../../presentation/controllers/http/stock/get-stock-items-controller'
import { GetStockMovementsController } from '../../presentation/controllers/http/stock/get-stock-movements-controller'

export const composeStockContext = () => {
  const repository = new StockItemRepository()
  const orderStockRepository = new OrderStockRepository()
  return {
    list: new GetStockItemsController(new GetStockItems(repository)),
    create: new CreateStockItemController(new CreateStockItem(repository)),
    move: new CreateStockMovementController(new CreateStockMovement(repository)),
    movements: new GetStockMovementsController(new GetStockMovements(repository)),
    order: new GetOrderStockController(new GetOrderStock(orderStockRepository)),
  }
}
