import { CreateStockItemRepository } from './create-stock-item-repository'

export interface GetStockItemsRepository {
  getStockItems: (request: GetStockItemsRepository.Request) => Promise<GetStockItemsRepository.Response>
}

export namespace GetStockItemsRepository {
  export type Request = {
    offset: number
    limit: number
    name?: string
  }

  export type Response = {
    data: Item[]
    total: number
    offset: number
    limit: number
  }

  export type Item = CreateStockItemRepository.Response
}
