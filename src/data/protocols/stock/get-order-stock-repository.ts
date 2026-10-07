import { IGetOrderStock } from '../../../domain/use-cases/stock/get-order-stock'

export interface GetOrderStockRepository {
  getOrderStock: (request: GetOrderStockRepository.Request) => Promise<GetOrderStockRepository.Response>
}

export namespace GetOrderStockRepository {
  export type Request = IGetOrderStock.Request
  export type Response = IGetOrderStock.Response | null
}
