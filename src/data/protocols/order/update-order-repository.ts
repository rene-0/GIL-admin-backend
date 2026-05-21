import { Order } from "../../../domain/models/entities/Order"

export interface UpdateOrderRepository {
  updateOrder: (request: UpdateOrderRepository.Request) => Promise<UpdateOrderRepository.Response>
}

export namespace UpdateOrderRepository {
  export type Product = {
    id: string
    quantity: number
    ingredients: string[]
  }

  export type Request = {
    orderId: string
    status?: Order["status"]
    contactId?: string
    conversationId?: string
    userId?: string
    adminId?: string
    products?: Product[]
  }

  export type Response = string
}
