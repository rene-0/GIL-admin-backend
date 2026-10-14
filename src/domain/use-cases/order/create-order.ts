import { OrderProductInput } from './order-product-input'
import { Order } from '../../models/entities/Order'

export interface ICreateOrder {
  createOrder: (request: ICreateOrder.Request) => Promise<ICreateOrder.Response>
}

export namespace ICreateOrder {
  export type Request = {
    adminId?: string
    conversationId?: string
    contactId: string
    products: OrderProductInput[]
    paymentType: string
    address: string | null
    deliveryType: 'delivery' | 'takeout'
  }

  export type Response = Order | undefined
}
