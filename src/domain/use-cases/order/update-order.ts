import { Order } from "../../models/entities/Order"

export interface IUpdateOrder {
  updateOrder: (request: IUpdateOrder.Request) => Promise<IUpdateOrder.Response>
}

export namespace IUpdateOrder {
  export type Request = {
    orderId: string
    status?: Order["status"]
    contactId?: string
    tableId?: string | null
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: "delivery" | "takeout" | "dine_in"
  }

  type Product = {
    id: string
    quantity: number
    ingredients: string[]
  }

  export type Response = Order | null
}
