import { Order } from '../../../domain/models/entities/Order'

export interface UpdateOrderRepository {
  updateOrder: (
    request: UpdateOrderRepository.Request,
  ) => Promise<UpdateOrderRepository.Response | null>
}

export namespace UpdateOrderRepository {
  export type Product = {
    id: string
    quantity: number
    ingredients: string[]
  }

  export type Request = {
    orderId: string
    status?: Order['status']
    contactId?: string
    tableId?: string | null
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: string
    deliveryFee?: number | null
  }

  export type Response = string
}
