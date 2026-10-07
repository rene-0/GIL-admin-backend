import { OrderProductInput } from '../../../domain/use-cases/order/order-product-input'
import { Order } from '../../../domain/models/entities/Order'

export interface UpdateOrderRepository {
  updateOrder: (
    request: UpdateOrderRepository.Request,
  ) => Promise<UpdateOrderRepository.Response | null>
}

export namespace UpdateOrderRepository {
  type Product = OrderProductInput

  export type Request = {
    orderId: string
    adminId: string
    status?: Order['status']
    returnToStock?: boolean
    contactId?: string
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: 'delivery' | 'takeout'
    deliveryFee?: number | null
  }

  export type Response = string
}
