import { OrderProductInput } from './order-product-input'
import { Order } from "../../models/entities/Order"

export interface IUpdateOrder {
  updateOrder: (request: IUpdateOrder.Request) => Promise<IUpdateOrder.Response>
}

export namespace IUpdateOrder {
  export type Request = {
    orderId: string
    adminId: string
    status?: Order["status"]
    returnToStock?: boolean
    contactId?: string
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: "delivery" | "takeout"
  }

  type Product = OrderProductInput

  export type Response = Order | null
}
