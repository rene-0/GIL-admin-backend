import { OrderRecord } from './order-record'

export interface FindContactPendingOrdersRepository {
  findContactPendingOrders: (request: FindContactPendingOrdersRepository.Request) => Promise<FindContactPendingOrdersRepository.Response>
}

export namespace FindContactPendingOrdersRepository {
  export type Request = { contactId: string }
  export type Response = OrderRecord[]
}
