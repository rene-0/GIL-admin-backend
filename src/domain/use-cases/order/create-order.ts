import { Order } from '../../models/entities/Order'
import { OrderProductInput } from './order-product-input'

export interface ICreateOrder {
  createOrder: (request: ICreateOrder.Request) => Promise<ICreateOrder.Response>
}

export namespace ICreateOrder {
  export type Request = {
    adminId?: string
    conversationId?: string
    contactId?: string
    tableId?: string | null
    products: OrderProductInput[]
    paymentType: string
    address: string | null
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
  }

  export type Response = Order | undefined
}
