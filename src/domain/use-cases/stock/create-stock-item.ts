import { StockItem, StockUnit } from '../../models/entities/StockItem'

export interface ICreateStockItem {
  createStockItem: (request: ICreateStockItem.Request) => Promise<ICreateStockItem.Response>
}

export namespace ICreateStockItem {
  export type Request = {
    name: string
    unit: StockUnit
  }
  export type Response = StockItem
}
