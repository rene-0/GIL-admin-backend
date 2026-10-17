import { StockItem } from '../../models/entities/StockItem'
import { ManualStockMovementType, StockMovement } from '../../models/entities/StockMovement'

export interface ICreateStockMovement {
  createStockMovement: (request: ICreateStockMovement.Request) => Promise<ICreateStockMovement.Response>
}

export namespace ICreateStockMovement {
  export type Request = {
    stockItemId: string
    adminId: string
    type: ManualStockMovementType
    quantity: number
    reason: string
  }

  export type Response = {
    stockItem: StockItem
    movement: StockMovement
  }
}
