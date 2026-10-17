import { StockMovement } from '../../models/entities/StockMovement'

export interface IGetStockMovements {
  getStockMovements: (request: IGetStockMovements.Request) => Promise<IGetStockMovements.Response>
}

export namespace IGetStockMovements {
  export type Request = {
    stockItemId?: string
    adminId?: string
    offset: number
    limit: number
  }

  export type Response = {
    data: StockMovement[]
    total: number
    offset: number
    limit: number
  }
}
