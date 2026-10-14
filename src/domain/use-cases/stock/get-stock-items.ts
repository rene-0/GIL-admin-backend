import { StockItem } from '../../models/entities/StockItem'

export interface IGetStockItems {
  getStockItems: (request: IGetStockItems.Request) => Promise<IGetStockItems.Response>
}

export namespace IGetStockItems {
  export type Request = {
    offset: number
    limit: number
    name?: string
  }

  export type Response = {
    data: StockItem[]
    total: number
    offset: number
    limit: number
  }
}
