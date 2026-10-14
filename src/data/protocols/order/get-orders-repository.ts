import { OrderRecord } from './order-record'

export interface GetOrdersRepository {
  getOrders: (request: GetOrdersRepository.Request) => Promise<GetOrdersRepository.Response>
}

export namespace GetOrdersRepository {
  export type Request = { offset?: number; limit?: number }
  export type Response = { data: OrderRecord[]; total: number; offset?: number; limit?: number }
}
