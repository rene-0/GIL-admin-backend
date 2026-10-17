import { OrderRecord } from './order-record'

export interface GetOrderRepository {
  getOrder: (request: GetOrderRepository.Request) => Promise<GetOrderRepository.Response>
}

export namespace GetOrderRepository {
  export type Request = { orderId: string }
  export type Response = OrderRecord | null
}
