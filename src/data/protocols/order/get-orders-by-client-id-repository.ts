import { OrderRecord } from './order-record'

export interface GetOrdersByContactIdRepository {
  getOrdersByContactId: (request: GetOrdersByContactIdRepository.Request) => Promise<GetOrdersByContactIdRepository.Response>
}

export namespace GetOrdersByContactIdRepository {
  export type Request = { contactId: string }
  export type Response = OrderRecord[]
}
