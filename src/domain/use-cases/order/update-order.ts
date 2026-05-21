import { Order } from "../../models/entities/Order"

export interface IUpdateOrder {
  updateOrder: (request: IUpdateOrder.Request) => Promise<IUpdateOrder.Response>
}

export namespace IUpdateOrder {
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

  export type Response = Order | null
}
