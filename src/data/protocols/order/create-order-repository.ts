import { OrderProductInput } from '../../../domain/use-cases/order/order-product-input'
import { Order } from '../../../domain/models/entities/Order'

export interface CreateOrderRepository {
  createOrder: (
    request: CreateOrderRepository.Request,
  ) => Promise<CreateOrderRepository.Response>
}

export namespace CreateOrderRepository {
  export type Request = {
    userId?: string
    adminId?: string
    tableId?: string | null
    products: Product[]
    status: Order['status']
    conversationId?: string
    contactId?: string
    paymentType: string
    address: string | null
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
    deliveryFee: number | null
  }

  type Product = OrderProductInput

  export type Response = {
    id: string
  }
}
