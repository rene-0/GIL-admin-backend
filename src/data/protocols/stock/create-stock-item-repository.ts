import { StockUnit } from '../../../domain/models/entities/StockItem'

export interface CreateStockItemRepository {
  createStockItem: (request: CreateStockItemRepository.Request) => Promise<CreateStockItemRepository.Response>
}

export namespace CreateStockItemRepository {
  export type Request = {
    name: string
    unit: StockUnit
  }
  export type Response = {
    id: string
    name: string
    unit: StockUnit
    balance: number
    createdAt: string
    updatedAt: string
  }
}
